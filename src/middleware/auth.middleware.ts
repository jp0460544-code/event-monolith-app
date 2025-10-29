import { Elysia } from 'elysia';
import { JWTUtils } from '../utils/jwt.utils.js';
import { UserRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

/**
 * Authentication middleware to verify JWT tokens
 */
export const authMiddleware = new Elysia({ name: 'auth' })
  .derive({ as: 'scoped' }, ({ headers }) => {
    const authHeader = headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      throw new Error('No token provided');
    }

    const payload = JWTUtils.verifyToken(token);
    if (!payload) {
      throw new Error('Invalid token');
    }

    return {
      user: payload as AuthenticatedUser
    };
  });

/**
 * Role-based authorization middleware
 */
export const requireRole = (requiredRole: UserRole) => {
  return new Elysia({ name: 'role-auth' })
    .derive({ as: 'scoped' }, ({ user }: { user: AuthenticatedUser }) => {
      if (!JWTUtils.hasRequiredRole(user.role, requiredRole)) {
        throw new Error(`Insufficient permissions. Required role: ${requiredRole}`);
      }

      return { user };
    });
};

/**
 * Middleware to check if user is organizer or admin
 */
export const requireOrganizerOrAdmin = new Elysia({ name: 'organizer-admin' })
  .derive({ as: 'scoped' }, ({ user }: { user: AuthenticatedUser }) => {
    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      throw new Error('Only organizers and admins can perform this action');
    }

    return { user };
  });

/**
 * Middleware to check if user is admin
 */
export const requireAdmin = new Elysia({ name: 'admin' })
  .derive({ as: 'scoped' }, ({ user }: { user: AuthenticatedUser }) => {
    if (user.role !== UserRole.ADMIN) {
      throw new Error('Only admins can perform this action');
    }

    return { user };
  });

/**
 * Error handling middleware for authentication errors
 */
export const authErrorHandler = new Elysia({ name: 'auth-error-handler' })
  .onError(({ error, set }) => {
    if (error.message === 'No token provided') {
      set.status = 401;
      return {
        success: false,
        message: 'Authentication required',
        error: 'NO_TOKEN'
      };
    }

    if (error.message === 'Invalid token') {
      set.status = 401;
      return {
        success: false,
        message: 'Invalid or expired token',
        error: 'INVALID_TOKEN'
      };
    }

    if (error.message.includes('Insufficient permissions') || 
        error.message.includes('Only organizers') || 
        error.message.includes('Only admins')) {
      set.status = 403;
      return {
        success: false,
        message: error.message,
        error: 'INSUFFICIENT_PERMISSIONS'
      };
    }

    // Re-throw other errors to be handled by global error handler
    throw error;
  });
