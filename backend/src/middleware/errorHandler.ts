import type { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';
import { logger } from '../services/logger.js';

export interface ApiError extends Error {
  statusCode?: number;
  details?: unknown;
}

export const errorHandler = (
  err: ApiError,
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id,
  });

  res.status(statusCode).json({
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export class HttpError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'HttpError';
  }
}

export const ApiResponse = {
  success: <T>(res: Response, data: T, statusCode = 200) => {
    res.status(statusCode).json({ success: true, data });
  },
  
  created: <T>(res: Response, data: T) => {
    res.status(201).json({ success: true, data });
  },
  
  error: (res: Response, message: string, statusCode = 400) => {
    res.status(statusCode).json({ success: false, error: { message } });
  },
  
  paginated: <T>(
    res: Response,
    data: T[],
    total: number,
    page: number,
    limit: number
  ) => {
    res.json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  },
};
