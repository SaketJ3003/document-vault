import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';

const READ_ONLY = ['GET', 'HEAD', 'OPTIONS'];

/**
 * Stops other websites from sending requests that change data with a visitor's cookie (CSRF).
 * Browsers always add the Origin header to these requests, and a website cannot fake it.
 */
export function checkOrigin(req: Request, res: Response, next: NextFunction): void {
  if (READ_ONLY.includes(req.method) || req.headers.origin === config.appUrl) {
    next();
    return;
  }
  res.status(403).json({ statusCode: 403, message: 'Request came from another website' });
}
