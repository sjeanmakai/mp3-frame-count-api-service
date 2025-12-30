import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types/errors';

/**
 * Centralized error-handling middleware for the application.
 *
 * @param err The error object thrown by controllers or middleware (can be any type)
 * @param req Express Request object
 * @param res Express Response object
 * @param next Express NextFunction
 */

export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
};
