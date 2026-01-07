import { Router } from 'express';
import { body } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automations = await prisma.automation.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        profile: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            testRuns: true,
          },
        },
      },
    });

    ApiResponse.success(res, { automations });
  })
);

router.post(
  '/',
  authenticateToken,
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name required'),
    body('description').optional().trim(),
    body('script').isString().withMessage('Script required'),
    body('recordedActions').isObject().optional(),
    body('profileId').optional().isString(),
    body('trigger').optional().isIn(['manual', 'schedule', 'event']),
    body('triggerConfig').optional().isObject(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, description, script, recordedActions, profileId, trigger, triggerConfig } = req.body;

    const automation = await prisma.automation.create({
      data: {
        userId: req.user!.id,
        name,
        description,
        script,
        recordedActions: recordedActions || [],
        profileId,
        trigger: trigger || 'manual',
        triggerConfig,
      },
      include: {
        profile: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    ApiResponse.created(res, { automation });
  })
);

router.get(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
      include: {
        profile: true,
        testRuns: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!automation) {
      throw new HttpError('Automation not found', 404);
    }

    ApiResponse.success(res, { automation });
  })
);

router.put(
  '/:id',
  authenticateToken,
  [
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('description').optional().trim(),
    body('script').optional().isString(),
    body('recordedActions').optional().isObject(),
    body('profileId').optional().isString(),
    body('trigger').optional().isIn(['manual', 'schedule', 'event']),
    body('triggerConfig').optional().isObject(),
    body('isActive').optional().isBoolean(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const existing = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Automation not found', 404);
    }

    const { name, description, script, recordedActions, profileId, trigger, triggerConfig, isActive } = req.body;

    const automation = await prisma.automation.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(script && { script }),
        ...(recordedActions !== undefined && { recordedActions }),
        ...(profileId !== undefined && { profileId }),
        ...(trigger && { trigger }),
        ...(triggerConfig !== undefined && { triggerConfig }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    ApiResponse.success(res, { automation });
  })
);

router.delete(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const existing = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Automation not found', 404);
    }

    await prisma.automation.delete({
      where: { id: req.params.id },
    });

    ApiResponse.success(res, { message: 'Automation deleted' });
  })
);

router.post(
  '/:id/run',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!automation) {
      throw new HttpError('Automation not found', 404);
    }

    const testRun = await prisma.testRun.create({
      data: {
        userId: req.user!.id,
        automationId: automation.id,
        profileId: automation.profileId || undefined,
        name: `Run: ${automation.name}`,
        status: 'pending',
      },
    });

    ApiResponse.created(res, { testRun, message: 'Automation queued for execution' });
  })
);

export { router as automationRouter };
