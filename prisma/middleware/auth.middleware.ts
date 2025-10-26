import { Elysia } from 'elysia'
import { verifyToken, JWTPayload } from '../utils/jwt.utils'

export const authMiddleware = new Elysia()
  .derive({ as: 'scoped' }, ({ headers }) => {
    const authHeader = headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        user: null,
        isAuthenticated: false
      }
    }

    const token = authHeader.substring(7)
    try {
      const payload = verifyToken(token)
      return {
        user: payload,
        isAuthenticated: true
      }
    } catch (error) {
      return {
        user: null,
        isAuthenticated: false
      }
    }
  })

export const requireAuth = new Elysia()
  .use(authMiddleware)
  .guard({
    beforeHandle: ({ user, isAuthenticated, set }) => {
      if (!isAuthenticated || !user) {
        set.status = 401
        return {
          error: 'Unauthorized',
          message: 'Authentication required'
        }
      }
    }
  })

export const requireRole = (allowedRoles: string[]) => {
  return new Elysia()
    .use(requireAuth)
    .guard({
      beforeHandle: ({ user, set }) => {
        if (!user || !allowedRoles.includes(user.role)) {
          set.status = 403
          return {
            error: 'Forbidden',
            message: `Access denied. Required roles: ${allowedRoles.join(', ')}`
          }
        }
      }
    })
}
