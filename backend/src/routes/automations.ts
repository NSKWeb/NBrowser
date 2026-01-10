import { Router, type Response } from 'express';
import { body } from 'express-validator';
import { authenticateToken, type AuthRequest } from '../middleware/auth.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { playbookService } from '../services/playbookService.js';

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
            actions: true,
            runs: true,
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
    body('recordedActions').optional(),
    body('actions').optional().isArray(),
    body('profileId').optional().isString(),
    body('trigger').optional().isIn(['manual', 'schedule', 'event']),
    body('triggerConfig').optional().isObject(),
    body('schedule').optional().isString(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, description, script, recordedActions, actions, profileId, trigger, triggerConfig, schedule } = req.body;

    const legacyActions = recordedActions ?? actions ?? [];

    const automation = await prisma.$transaction(async (tx) => {
      const created = await tx.automation.create({
        data: {
          userId: req.user!.id,
          name,
          description,
          script,
          recordedActions: legacyActions,
          profileId,
          trigger: trigger || 'manual',
          triggerConfig,
          schedule,
        },
      });

      if (Array.isArray(actions) && actions.length > 0) {
        await tx.recordedAction.createMany({
          data: actions.map((a: any, idx: number) => ({
            automationId: created.id,
            type: a.type,
            order: typeof a.order === 'number' ? a.order : idx + 1,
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
        actions: { orderBy: { order: 'asc' } },
        runs: {
          orderBy: { startTime: 'desc' },
          take: 10,
        },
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
    body('recordedActions').optional(),
    body('profileId').optional().isString(),
    body('trigger').optional().isIn(['manual', 'schedule', 'event']),
    body('triggerConfig').optional().isObject(),
    body('schedule').optional().isString(),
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

    const { name, description, script, recordedActions, profileId, trigger, triggerConfig, schedule, isActive } = req.body;

    const automation = await prisma.automation.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(script && { script }),
        ...(recordedActions !== undefined && { recordedActions }),
        ...(profileId !== undefined && { profileId }),
        ...(trigger !== undefined && { trigger }),
        ...(triggerConfig !== undefined && { triggerConfig }),
        ...(schedule !== undefined && { schedule }),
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

router.get(
  '/:id/actions',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const actions = await prisma.recordedAction.findMany({
      where: { automationId: automation.id },
      orderBy: { order: 'asc' },
    });

    ApiResponse.success(res, {
      actions: actions.length ? actions : (automation.recordedActions as any) ?? [],
    });
  })
);

router.post(
  '/:id/actions',
  authenticateToken,
  [
    body('type').isString().withMessage('type required'),
    body('target').optional(),
    body('value').optional().isString(),
    body('url').optional().isString(),
    body('waitTime').optional().isInt({ min: 0 }),
    body('scrollX').optional().isInt(),
    body('scrollY').optional().isInt(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const last = await prisma.recordedAction.findFirst({
      where: { automationId: automation.id },
      orderBy: { order: 'desc' },
    });

    const created = await prisma.recordedAction.create({
      data: {
        automationId: automation.id,
        type: req.body.type,
        order: (last?.order ?? 0) + 1,
        target: req.body.target ?? undefined,
        value: req.body.value ?? undefined,
        url: req.body.url ?? undefined,
        waitTime: req.body.waitTime !== undefined ? Number(req.body.waitTime) : undefined,
        scrollX: req.body.scrollX !== undefined ? Number(req.body.scrollX) : undefined,
        scrollY: req.body.scrollY !== undefined ? Number(req.body.scrollY) : undefined,
      },
    });

    ApiResponse.created(res, { action: created });
  })
);

router.put(
  '/:id/actions/:actionId',
  authenticateToken,
  [
    body('type').optional().isString(),
    body('order').optional().isInt({ min: 1 }),
    body('target').optional(),
    body('value').optional().isString(),
    body('url').optional().isString(),
    body('waitTime').optional().isInt({ min: 0 }),
    body('scrollX').optional().isInt(),
    body('scrollY').optional().isInt(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const action = await prisma.recordedAction.findFirst({
      where: { id: req.params.actionId, automationId: automation.id },
    });

    if (!action) throw new HttpError('Action not found', 404);

    const { type, order, target, value, url, waitTime, scrollX, scrollY } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      const a = await tx.recordedAction.update({
        where: { id: action.id },
        data: {
          ...(type !== undefined && { type }),
          ...(order !== undefined && { order: Number(order) }),
          ...(target !== undefined && { target }),
          ...(value !== undefined && { value }),
          ...(url !== undefined && { url }),
          ...(waitTime !== undefined && { waitTime: Number(waitTime) }),
          ...(scrollX !== undefined && { scrollX: Number(scrollX) }),
          ...(scrollY !== undefined && { scrollY: Number(scrollY) }),
        },
      });

      // Normalize ordering to 1..N
      const all = await tx.recordedAction.findMany({
        where: { automationId: automation.id },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      });

      await Promise.all(
        all.map((item, idx) =>
          tx.recordedAction.update({
            where: { id: item.id },
            data: { order: idx + 1 },
          })
        )
      );

      return a;
    });

    ApiResponse.success(res, { action: updated });
  })
);

router.delete(
  '/:id/actions/:actionId',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const action = await prisma.recordedAction.findFirst({
      where: { id: req.params.actionId, automationId: automation.id },
    });

    if (!action) throw new HttpError('Action not found', 404);

    await prisma.$transaction(async (tx) => {
      await tx.recordedAction.delete({ where: { id: action.id } });

      const remaining = await tx.recordedAction.findMany({
        where: { automationId: automation.id },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      });

      await Promise.all(
        remaining.map((item, idx) =>
          tx.recordedAction.update({
            where: { id: item.id },
            data: { order: idx + 1 },
          })
        )
      );
    });

    ApiResponse.success(res, { message: 'Action deleted' });
  })
);

router.post(
  '/:id/duplicate',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
      include: {
        actions: { orderBy: { order: 'asc' } },
      },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const duplicated = await prisma.$transaction(async (tx) => {
      const created = await tx.automation.create({
        data: {
          userId: req.user!.id,
          profileId: automation.profileId,
          name: `${automation.name} (Copy)`,
          description: automation.description,
          script: automation.script,
          recordedActions: automation.recordedActions,
          trigger: automation.trigger,
          triggerConfig: automation.triggerConfig as any,
          schedule: automation.schedule,
          isActive: automation.isActive,
        },
      });

      if (automation.actions.length > 0) {
        await tx.recordedAction.createMany({
          data: automation.actions.map((a) => ({
            automationId: created.id,
            type: a.type,
            order: a.order,
            target: a.target as any,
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
        include: { actions: { orderBy: { order: 'asc' } } },
      });
    });

    ApiResponse.created(res, { automation: duplicated });
  })
);

router.post(
  '/:id/run',
  authenticateToken,
  [
    body('options').optional().isObject(),
  ],
  validateRequest,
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

    const { runId } = await playbookService.runAutomation(automation.id, req.user!.id, req.body.options);

    ApiResponse.created(res, { runId, message: 'Automation started' });
  })
);

router.get(
  '/:id/runs',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const runs = await prisma.automationRun.findMany({
      where: { automationId: automation.id },
      orderBy: { startTime: 'desc' },
      take: 50,
    });

    ApiResponse.success(res, { runs });
  })
);

router.get(
  '/:id/runs/:runId',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const automation = await prisma.automation.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (!automation) throw new HttpError('Automation not found', 404);

    const run = await prisma.automationRun.findFirst({
      where: { id: req.params.runId, automationId: automation.id },
      include: {
        actions: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!run) throw new HttpError('Run not found', 404);

    ApiResponse.success(res, { run });
  })
);

export { router as automationRouter };
