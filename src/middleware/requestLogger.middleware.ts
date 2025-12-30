import { Request, Response, NextFunction } from 'express';

/**
 * Simple request logger middleware.
 * Logs the HTTP method and request path for each incoming request.
 *
 * @param req Express Request object
 * @param res Express Response object
 * @param next Express NextFunction to pass control to the next middleware
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log(`${req.method} ${req.path}`);
  next();
};
