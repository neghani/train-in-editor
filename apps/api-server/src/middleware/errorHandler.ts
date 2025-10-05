/**
 * Error Handler Middleware
 * Implements PRINCIPLES.md error handling standards
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '@learn/types';
import { logger } from '../utils/logger';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  logger.error('Unhandled error:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body
  });

  const response: ApiResponse = {
    success: false,
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : error.message
  };

  res.status(500).json(response);
}

