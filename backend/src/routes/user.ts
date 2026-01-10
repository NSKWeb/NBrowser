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
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true,
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            tier: true,
            status: true,
            renewalDate: true,
          },
        },
      },
    });

    if (!user) {
      throw new HttpError('User not found', 404);
    }

    const { subscriptions, ...rest } = user;

    ApiResponse.success(res, {
      user: {
        ...rest,
        subscription: subscriptions[0] ?? null,
      },
    });
  })
);

router.put(
  '/',
  authenticateToken,
  [
    body('name').optional().trim().isLength({ max: 100 }),
    body('avatar').optional().isURL(),
  ],
  validateRequest,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, avatar } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(name && { name }),
        ...(avatar && { avatar }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
      },
    });

    ApiResponse.success(res, { user });
  })
);

router.delete(
  '/',
  authenticateToken,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    await prisma.user.delete({
      where: { id: req.user!.id },
    });

    ApiResponse.success(res, { message: 'Account deleted successfully' });
  })
);

export { router as userRouter };
