// Puppeteer Automation API Routes for Fingerprint Integration
import { Router, type Response } from 'express';
import { body } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { puppeteerFingerprintService } from '../services/puppeteerFingerprintService.js';

const router = Router();

// Launch browser with fingerprint
router.post(
  '/launch',
  authenticateToken,
  [
    body('profileId').isString().withMessage('Profile ID required'),
    body('browserId').optional().isString(),
    body('headless').optional().isBoolean(),
    body('url').optional().isString(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { profileId, browserId, headless, url } = req.body;

    // Get profile with fingerprint
    const profile = await prisma.profile.findFirst({
      where: {
        id: profileId,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    if (!profile.fingerprint) {
      throw new HttpError('No fingerprint found for this profile', 400);
    }

    try {
      // Generate browser ID if not provided
      const actualBrowserId = browserId || `browser_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Launch browser with fingerprint
      const browser = await puppeteerFingerprintService.launchBrowserWithFingerprint(actualBrowserId, {
        fingerprint: profile.fingerprint as any,
        launchOptions: {
          headless: headless || false,
        },
      });

      // Navigate to URL if provided
      if (url) {
        const pages = await browser.pages();
        if (pages.length > 0) {
          await pages[0].goto(url, { waitUntil: 'networkidle2' });
        }
      }

      ApiResponse.success(res, {
        browserId: actualBrowserId,
        profileId,
        headless: headless || false,
        url: url || null,
        fingerprint: profile.fingerprint,
      });
    } catch (error) {
      console.error('Failed to launch browser:', error);
      throw new HttpError('Failed to launch browser with fingerprint', 500);
    }
  })
);

// Close browser
router.delete(
  '/:browserId',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId } = req.params;

    try {
      await puppeteerFingerprintService.closeBrowser(browserId);
      ApiResponse.success(res, { message: 'Browser closed successfully' });
    } catch (error) {
      console.error('Failed to close browser:', error);
      throw new HttpError('Failed to close browser', 500);
    }
  })
);

// Create page with fingerprint
router.post(
  '/:browserId/page',
  authenticateToken,
  [
    body('profileId').isString().withMessage('Profile ID required'),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId } = req.params;
    const { profileId } = req.body;

    const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
    const browser = activeBrowsers.get(browserId);

    if (!browser) {
      throw new HttpError('Browser not found or not active', 404);
    }

    // Get profile fingerprint
    const profile = await prisma.profile.findFirst({
      where: {
        id: profileId,
        userId: req.user!.id,
      },
    });

    if (!profile || !profile.fingerprint) {
      throw new HttpError('Profile or fingerprint not found', 404);
    }

    try {
      const page = await puppeteerFingerprintService.createPageWithFingerprint(browser, profile.fingerprint as any);
      
      ApiResponse.success(res, {
        pageId: `page_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        browserId,
        profileId,
      });
    } catch (error) {
      console.error('Failed to create page:', error);
      throw new HttpError('Failed to create page with fingerprint', 500);
    }
  })
);

// Navigate page
router.post(
  '/:browserId/page/:pageId/navigate',
  authenticateToken,
  [
    body('url').isURL().withMessage('Valid URL required'),
    body('waitUntil').optional().isString(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId, pageId } = req.params;
    const { url, waitUntil } = req.body;

    const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
    const browser = activeBrowsers.get(browserId);

    if (!browser) {
      throw new HttpError('Browser not found or not active', 404);
    }

    try {
      const pages = await browser.pages();
      const page = pages.find(p => (p as any)._pageId === pageId) || pages[0];

      if (!page) {
        throw new HttpError('Page not found', 404);
      }

      await page.goto(url, { 
        waitUntil: waitUntil || 'networkidle2' 
      });

      ApiResponse.success(res, {
        message: 'Page navigated successfully',
        url,
        title: await page.title(),
      });
    } catch (error) {
      console.error('Failed to navigate page:', error);
      throw new HttpError('Failed to navigate page', 500);
    }
  })
);

// Get page content
router.get(
  '/:browserId/page/:pageId/content',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId, pageId } = req.params;

    const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
    const browser = activeBrowsers.get(browserId);

    if (!browser) {
      throw new HttpError('Browser not found or not active', 404);
    }

    try {
      const pages = await browser.pages();
      const page = pages.find(p => (p as any)._pageId === pageId) || pages[0];

      if (!page) {
        throw new HttpError('Page not found', 404);
      }

      const content = await page.content();
      const title = await page.title();
      const url = page.url();

      ApiResponse.success(res, {
        content,
        title,
        url,
      });
    } catch (error) {
      console.error('Failed to get page content:', error);
      throw new HttpError('Failed to get page content', 500);
    }
  })
);

// Execute JavaScript
router.post(
  '/:browserId/page/:pageId/execute',
  authenticateToken,
  [
    body('script').isString().withMessage('JavaScript code required'),
    body('args').optional().isArray(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId, pageId } = req.params;
    const { script, args = [] } = req.body;

    const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
    const browser = activeBrowsers.get(browserId);

    if (!browser) {
      throw new HttpError('Browser not found or not active', 404);
    }

    try {
      const pages = await browser.pages();
      const page = pages.find(p => (p as any)._pageId === pageId) || pages[0];

      if (!page) {
        throw new HttpError('Page not found', 404);
      }

      const result = await page.evaluate(script, ...args);

      ApiResponse.success(res, {
        result,
      });
    } catch (error) {
      console.error('Failed to execute script:', error);
      throw new HttpError('Failed to execute JavaScript', 500);
    }
  })
);

// Take screenshot
router.get(
  '/:browserId/page/:pageId/screenshot',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { browserId, pageId } = req.params;
    const { fullPage = 'false' } = req.query;

    const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
    const browser = activeBrowsers.get(browserId);

    if (!browser) {
      throw new HttpError('Browser not found or not active', 404);
    }

    try {
      const pages = await browser.pages();
      const page = pages.find(p => (p as any)._pageId === pageId) || pages[0];

      if (!page) {
        throw new HttpError('Page not found', 404);
      }

      const screenshot = await page.screenshot({ 
        fullPage: fullPage === 'true',
        type: 'png'
      });

      // Convert buffer to base64 for JSON response
      const base64Screenshot = screenshot.toString('base64');

      ApiResponse.success(res, {
        screenshot: base64Screenshot,
        format: 'png',
        fullPage: fullPage === 'true',
      });
    } catch (error) {
      console.error('Failed to take screenshot:', error);
      throw new HttpError('Failed to take screenshot', 500);
    }
  })
);

// Get active browsers
router.get(
  '/browsers',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    try {
      const activeBrowsers = puppeteerFingerprintService.getActiveBrowsers();
      const browsers = Array.from(activeBrowsers.entries()).map(([id, browser]) => ({
        id,
        fingerprint: browser.fingerprint,
        userAgent: browser.originalUserAgent,
        created: 'Unknown', // We'd need to track creation time
      }));

      ApiResponse.success(res, {
        browsers,
        count: browsers.length,
      });
    } catch (error) {
      console.error('Failed to get active browsers:', error);
      throw new HttpError('Failed to get active browsers', 500);
    }
  })
);

// Close all browsers
router.delete(
  '/browsers',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    try {
      await puppeteerFingerprintService.cleanup();
      ApiResponse.success(res, { message: 'All browsers closed successfully' });
    } catch (error) {
      console.error('Failed to cleanup browsers:', error);
      throw new HttpError('Failed to cleanup browsers', 500);
    }
  })
);

export { router as puppeteerRouter };