import { Router, type Response } from 'express';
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
    const { page = 1, limit = 20, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: Record<string, unknown> = { userId: req.user!.id };
    if (status && status !== 'all') {
      where.status = status;
    }

    const [testRuns, total] = await Promise.all([
      prisma.testRun.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
        include: {
          profile: {
            select: {
              id: true,
              name: true,
            },
          },
          automation: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.testRun.count({ where }),
    ]);

    ApiResponse.paginated(res, testRuns, total, Number(page), Number(limit));
  })
);

router.post(
  '/',
  authenticateToken,
  [
    body('name').optional().trim().isLength({ max: 200 }),
    body('profileId').optional().isString(),
    body('automationId').optional().isString(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, profileId, automationId } = req.body;

    const testRun = await prisma.testRun.create({
      data: {
        userId: req.user!.id,
        profileId,
        automationId,
        name: name || 'Manual Test Run',
        status: 'pending',
      },
    });

    ApiResponse.created(res, { testRun });
  })
);

router.get(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const testRun = await prisma.testRun.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
      include: {
        profile: true,
        automation: true,
      },
    });

    if (!testRun) {
      throw new HttpError('Test run not found', 404);
    }

    ApiResponse.success(res, { testRun });
  })
);

router.patch(
  '/:id/status',
  authenticateToken,
  [
    body('status')
      .isIn(['pending', 'running', 'completed', 'failed', 'stopped'])
      .withMessage('Invalid status'),
    body('result').optional(),
    body('logs').optional(),
    body('duration').optional().isInt(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { status, result, logs, duration } = req.body;

    const existing = await prisma.testRun.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Test run not found', 404);
    }

    const updateData: Record<string, unknown> = { status };

    if (status === 'running' && !existing.startedAt) {
      updateData.startedAt = new Date();
    }

    if (['completed', 'failed', 'stopped'].includes(status)) {
      updateData.completedAt = new Date();
    }

    if (result) updateData.result = result;
    if (logs) updateData.logs = logs;
    if (duration) updateData.duration = duration;

    const testRun = await prisma.testRun.update({
      where: { id: req.params.id },
      data: updateData,
    });

    ApiResponse.success(res, { testRun });
  })
);

router.delete(
  '/:id',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const existing = await prisma.testRun.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id,
      },
    });

    if (!existing) {
      throw new HttpError('Test run not found', 404);
    }

    await prisma.testRun.delete({
      where: { id: req.params.id },
    });

    ApiResponse.success(res, { message: 'Test run deleted' });
  })
);

export { router as testRunRouter };
