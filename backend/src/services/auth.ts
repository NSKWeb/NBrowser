import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { logger } from '../services/logger.js';
import { asyncHandler, HttpError, ApiResponse } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';
import { Response } from 'express';

const SALT_ROUNDS = 12;
const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

interface TokenPayload {
  id: string;
  email: string;
}

interface RegisterBody {
  email: string;
  password: string;
  name?: string;
}

interface LoginBody {
  email: string;
  password: string;
}

const generateTokens = (payload: TokenPayload) => {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

const saveRefreshToken = async (userId: string, token: string, expiresAt: Date) => {
  await prisma.session.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });
};

const revokeRefreshToken = async (token: string) => {
  await prisma.session.deleteMany({
    where: { token },
  });
};

const revokeAllUserTokens = async (userId: string) => {
  await prisma.session.deleteMany({
    where: { userId },
  });
};

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password, name } = req.body as RegisterBody;

  if (!email || !password) {
    throw new HttpError('Email and password are required', 400);
  }

  if (password.length < 8) {
    throw new HttpError('Password must be at least 8 characters', 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    throw new HttpError('Email already registered', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashedPassword,
      name: name?.trim(),
    },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });

  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email });
  
  const refreshExpiry = new Date();
  refreshExpiry.setDate(refreshExpiry.getDate() + 7);
  
  await saveRefreshToken(user.id, refreshToken, refreshExpiry);

  logger.info(`User registered: ${user.email}`);

  ApiResponse.created(res, {
    user,
    accessToken,
    refreshToken,
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body as LoginBody;

  if (!email || !password) {
    throw new HttpError('Email and password are required', 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    throw new HttpError('Invalid email or password', 401);
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new HttpError('Invalid email or password', 401);
  }

  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email });
  
  const refreshExpiry = new Date();
  refreshExpiry.setDate(refreshExpiry.getDate() + 7);
  
  await saveRefreshToken(user.id, refreshToken, refreshExpiry);

  logger.info(`User logged in: ${user.email}`);

  ApiResponse.success(res, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    accessToken,
    refreshToken,
  });
});

export const refresh = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new HttpError('Refresh token required', 400);
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as TokenPayload;

    const session = await prisma.session.findUnique({
      where: { token: refreshToken },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new HttpError('Invalid or expired refresh token', 401);
    }

    await revokeRefreshToken(refreshToken);

    const tokens = generateTokens({ id: decoded.id, email: decoded.email });
    
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7);
    
    await saveRefreshToken(decoded.id, tokens.refreshToken, refreshExpiry);

    ApiResponse.success(res, {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    throw new HttpError('Invalid or expired refresh token', 401);
  }
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }

  ApiResponse.success(res, { message: 'Logged out successfully' });
});

export const logoutAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.user) {
    await revokeAllUserTokens(req.user.id);
  }

  ApiResponse.success(res, { message: 'Logged out from all devices' });
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new HttpError('Not authenticated', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      createdAt: true,
      _count: {
        select: {
          profiles: true,
          automations: true,
        },
      },
    },
  });

  if (!user) {
    throw new HttpError('User not found', 404);
  }

  ApiResponse.success(res, { user });
});
