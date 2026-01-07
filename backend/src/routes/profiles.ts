import { Router } from 'express';
import { body } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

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

export { router as profileRouter };
