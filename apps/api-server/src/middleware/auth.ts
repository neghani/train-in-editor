/**
 * Authentication Middleware
 * Implements PRINCIPLES.md security standards for JWT authentication
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponse, User } from '@learn/types';
import { jwtService } from '../services/jwt';
import { database } from '../services/database';
import { logger } from '../utils/logger';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * Authentication middleware - verifies JWT token
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = jwtService.extractTokenFromHeader(authHeader);

    if (!token) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication token required'
      };
      res.status(401).json(response);
      return;
    }

    // Verify token
    const payload = jwtService.verifyToken(token);

    // Get user from database
    const user = await database.prisma.user.findUnique({
      where: { id: payload.userId }
    });

    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'User not found'
      };
      res.status(401).json(response);
      return;
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.toLowerCase() as 'student' | 'instructor' | 'admin',
      cohort_id: user.cohort_id || undefined,
      created_at: user.created_at.toISOString()
    };

    next();
  } catch (error) {
    logger.error('Authentication failed:', error);

    const response: ApiResponse = {
      success: false,
      error: 'Unauthorized',
      message: error instanceof Error ? error.message : 'Authentication failed'
    };

    res.status(401).json(response);
  }
}

/**
 * Role-based access control middleware
 */
export function requireRole(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      };
      res.status(401).json(response);
      return;
    }

    if (!roles.includes(req.user.role)) {
      const response: ApiResponse = {
        success: false,
        error: 'Forbidden',
        message: 'Insufficient permissions'
      };
      res.status(403).json(response);
      return;
    }

    next();
  };
}

/**
 * Optional authentication middleware - doesn't fail if no token
 */
export async function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = jwtService.extractTokenFromHeader(authHeader);

    if (token) {
      const payload = jwtService.verifyToken(token);
      const user = await database.prisma.user.findUnique({
        where: { id: payload.userId }
      });

      if (user) {
        req.user = {
          id: user.id,
          email: user.email,
          role: user.role.toLowerCase() as 'student' | 'instructor' | 'admin',
          cohort_id: user.cohort_id || undefined,
          created_at: user.created_at.toISOString()
        };
      }
    }

    next();
  } catch (error) {
    // Log error but don't fail the request
    logger.warn('Optional authentication failed:', error);
    next();
  }
}

/**
 * Check if user owns resource
 */
export function requireOwnership(resourceField: string = 'owner_id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      };
      res.status(401).json(response);
      return;
    }

    // Check if user is admin (admins can access everything)
    if (req.user.role === 'admin') {
      next();
      return;
    }

    // Check ownership
    const resourceOwnerId = req.params[resourceField] || req.body[resourceField];
    
    if (resourceOwnerId && resourceOwnerId !== req.user.id) {
      const response: ApiResponse = {
        success: false,
        error: 'Forbidden',
        message: 'You can only access your own resources'
      };
      res.status(403).json(response);
      return;
    }

    next();
  };
}


