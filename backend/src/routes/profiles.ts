import { Router, type Response } from 'express';
import { body } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { AuthRequest } from '../middleware/auth.js';
import { fingerprintService } from '../services/fingerprintService.js';
import { recordingService } from '../services/recordingService.js';

const router = Router();

const defaultFingerprint = {
  platform: 'Windows',
  browser: 'Chrome',
  webglVendor: 'Google Inc.',
  hardwareConcurrency: 4,
  deviceMemory: 8,
  languages: ['en-US', 'en'],
  timezone: 'America/New_York',
  doNotTrack: false,
};

router.get(
  '/',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profiles = await prisma.profile.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        userAgent: true,
        screenWidth: true,
        screenHeight: true,
        proxy: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            automations: true,
            testRuns: true,
          },
        },
      },
    });

    ApiResponse.success(res, { profiles });
  })
);

router.post(
  '/',
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name required'),
    body('fingerprint').optional(),
    body('proxy').optional().isString(),
    body('userAgent').optional().isString(),
    body('screenWidth').optional().isInt(),
    body('screenHeight').optional().isInt(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, fingerprint, proxy, userAgent, screenWidth, screenHeight } = req.body;

    const profile = await prisma.profile.create({
      data: {
        userId: req.user!.id,
        name,
        fingerprint: fingerprint || defaultFingerprint,
        proxy,
        userAgent,
        screenWidth,
        screenHeight,
      },
    });

    ApiResponse.created(res, { profile });
  })
);

router.get(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    ApiResponse.success(res, { profile });
  })
);

router.put(
  '/:id',
  authenticateToken,
  [
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('fingerprint').optional(),
    body('proxy').optional().isString(),
    body('userAgent').optional().isString(),
    body('screenWidth').optional().isInt(),
    body('screenHeight').optional().isInt(),
    body('isActive').optional().isBoolean(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const existing = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Profile not found', 404);
    }

    const { name, fingerprint, proxy, userAgent, screenWidth, screenHeight, isActive } = req.body;

    const profile = await prisma.profile.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(fingerprint && { fingerprint }),
        ...(proxy !== undefined && { proxy }),
        ...(userAgent !== undefined && { userAgent }),
        ...(screenWidth !== undefined && { screenWidth }),
        ...(screenHeight !== undefined && { screenHeight }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    ApiResponse.success(res, { profile });
  })
);

router.delete(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const existing = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Profile not found', 404);
    }

    await prisma.profile.delete({
      where: { id: req.params.id },
    });

    ApiResponse.success(res, { message: 'Profile deleted' });
  })
);

// Generate fingerprint for profile
router.post(
  '/:id/generate-fingerprint',
  authenticateToken,
  [
    body('devicePreset').optional().isString(),
    body('os').optional().isString(),
    body('browser').optional().isString(),
    body('device').optional().isString(),
    body('language').optional().isString(),
    body('timezone').optional().isString(),
    body('customFonts').optional().isArray(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    const options = {
      devicePreset: req.body.devicePreset,
      os: req.body.os,
      browser: req.body.browser,
      device: req.body.device,
      language: req.body.language,
      timezone: req.body.timezone,
      customFonts: req.body.customFonts,
    };

    const fingerprint = await fingerprintService.generateFingerprint(profile.id, options);

    // Update profile with new fingerprint
    const updatedProfile = await prisma.profile.update({
      where: { id: profile.id },
      data: {
        fingerprint,
        devicePreset: options.devicePreset,
        timezone: options.timezone || 'UTC',
        language: options.language || 'en-US',
        fontList: fingerprint.fonts,
        pluginList: fingerprint.plugins,
        webglData: fingerprint.webgl,
        canvasFingerprint: fingerprint.canvas.fingerprint,
        hardwareConcurrency: fingerprint.hardwareConcurrency,
        deviceMemory: fingerprint.deviceMemory,
        maxTouchPoints: fingerprint.maxTouchPoints,
        lastFingerprintUpdate: new Date(),
      },
    });

    ApiResponse.success(res, { 
      profile: updatedProfile,
      fingerprint 
    });
  })
);

// Get current fingerprint for profile
router.get(
  '/:id/fingerprint',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
      select: {
        id: true,
        name: true,
        fingerprint: true,
        devicePreset: true,
        timezone: true,
        language: true,
        fontList: true,
        pluginList: true,
        webglData: true,
        canvasFingerprint: true,
        hardwareConcurrency: true,
        deviceMemory: true,
        maxTouchPoints: true,
        validationScore: true,
        lastFingerprintUpdate: true,
        detectionRisk: true,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    ApiResponse.success(res, { fingerprint: profile });
  })
);

// Validate fingerprint authenticity
router.post(
  '/:id/validate-fingerprint',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    if (!profile.fingerprint) {
      throw new HttpError('No fingerprint found for this profile', 400);
    }

    const validation = fingerprintService.validateFingerprint(profile.fingerprint as any);
    
    // Update profile with validation score
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        validationScore: validation.score,
      },
    });

    ApiResponse.success(res, { validation });
  })
);

// Test fingerprint against detection systems
router.get(
  '/:id/test-fingerprint',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    if (!profile.fingerprint) {
      throw new HttpError('No fingerprint found for this profile', 400);
    }

    const testResults = await fingerprintService.testFingerprint(profile.id, profile.fingerprint as any);
    
    // Update profile with detection risk
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        detectionRisk: testResults.detectionRisk,
      },
    });

    ApiResponse.success(res, { testResults });
  })
);

// Get available device presets
router.get(
  '/device-presets',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { DEVICE_PRESETS } = await import('../data/fingerprint-data.js');
    
    ApiResponse.success(res, { devicePresets: DEVICE_PRESETS });
  })
);

// Get available user agents
router.get(
  '/user-agents',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { USER_AGENT_LIBRARY } = await import('../data/user-agents.js');
    
    ApiResponse.success(res, { userAgents: USER_AGENT_LIBRARY });
  })
);

// Start recording an automation for a profile (launches a visible Puppeteer browser)
router.post(
  '/:id/automations/start-recording',
  authenticateToken,
  [
    body('url').optional().isString(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    if (!profile.fingerprint) {
      throw new HttpError('No fingerprint found for this profile', 400);
    }

    const { sessionId } = await recordingService.startRecording({
      userId: req.user!.id,
      profileId: profile.id,
      fingerprint: profile.fingerprint as any,
      url: req.body.url,
    });

    ApiResponse.created(res, { sessionId });
  })
);

// Poll a recording session for live action feed
router.get(
  '/:id/automations/recording/:sessionId',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    const session = recordingService.getSession(req.params.sessionId);
    if (!session || session.profileId !== profile.id || session.userId !== req.user!.id) {
      throw new HttpError('Recording session not found', 404);
    }

    ApiResponse.success(res, {
      sessionId: session.id,
      startedAt: session.startedAt,
      actionCount: session.actions.length,
      actions: session.actions,
    });
  })
);

// Stop recording and persist the automation
router.post(
  '/:id/automations/stop-recording',
  authenticateToken,
  [
    body('sessionId').isString().withMessage('sessionId required'),
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('name required'),
    body('description').optional().trim(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const profile = await prisma.profile.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!profile) {
      throw new HttpError('Profile not found', 404);
    }

    const session = recordingService.getSession(req.body.sessionId);
    if (!session || session.profileId !== profile.id || session.userId !== req.user!.id) {
      throw new HttpError('Recording session not found', 404);
    }

    const { actions } = await recordingService.stopRecording(req.body.sessionId);

    const automation = await prisma.$transaction(async (tx) => {
      const created = await tx.automation.create({
        data: {
          userId: req.user!.id,
          profileId: profile.id,
          name: req.body.name,
          description: req.body.description,
          script: JSON.stringify({ version: 1, actions }),
          recordedActions: actions as any,
          trigger: 'manual',
        },
        include: {
          profile: { select: { id: true, name: true } },
        },
      });

      if (actions.length > 0) {
        await tx.recordedAction.createMany({
          data: actions.map((a: any, idx: number) => ({
            automationId: created.id,
            type: a.type,
            order: idx + 1,
            target: a.target ?? undefined,
            value: a.value ?? undefined,
            url: a.url ?? undefined,
            waitTime: a.waitTime ?? undefined,
            scrollX: a.scrollX ?? undefined,
            scrollY: a.scrollY ?? undefined,
            timestamp: a.timestamp ?? undefined,
            duration: a.duration ?? undefined,
          })),
        });
      }

      return tx.automation.findUnique({
        where: { id: created.id },
        include: {
          profile: { select: { id: true, name: true } },
          actions: { orderBy: { order: 'asc' } },
        },
      });
    });

    ApiResponse.created(res, { automation });
  })
);

export { router as profileRouter };
