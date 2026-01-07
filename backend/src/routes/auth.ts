import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, refresh, logout, getMe, logoutAll } from '../services/auth.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
    body('name').optional().trim().isLength({ max: 100 }),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validateRequest,
  login
);

router.post(
  '/refresh',
  [body('refreshToken').notEmpty()],
  validateRequest,
  refresh
);

router.post(
  '/logout',
  [body('refreshToken').optional()],
  logout
);

router.post('/logout-all', authenticateToken, logoutAll);

router.get('/me', authenticateToken, getMe);

export { router as authRouter };
