import { Elysia } from 'elysia';
import { AuthController } from '../controllers/auth.controller.js';
import { AuthService } from '../services/auth.service.js';
import { EmailService } from '../services/email.service.js';
import { PrismaClient } from '@prisma/client';

export const authRoutes = (prisma: PrismaClient) => {
  const authService = new AuthService(prisma);
  const emailService = new EmailService();
  const authController = new AuthController(authService, emailService);

  return new Elysia({ prefix: '/auth' })
    .post('/signup', ({ body }) => authController.signup(body), {
      detail: {
        summary: 'Register a new user',
        description: 'Create a new user account with email and password',
        tags: ['Authentication'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 6 },
                  role: { type: 'string', enum: ['ADMIN', 'ORGANIZER', 'ATTENDEE'] }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    message: { type: 'string' },
                    user: { type: 'object' },
                    emailSent: { type: 'boolean' },
                    emailPreviewUrl: { type: 'string' }
                  }
                }
              }
            }
          },
          400: {
            description: 'Validation error or user already exists'
          }
        }
      }
    })
    .post('/login', ({ body }) => authController.login(body), {
      detail: {
        summary: 'Login user',
        description: 'Authenticate user and return JWT token',
        tags: ['Authentication'],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    message: { type: 'string' },
                    token: { type: 'string' },
                    user: { type: 'object' }
                  }
                }
              }
            }
          },
          401: {
            description: 'Invalid credentials'
          }
        }
      }
    })
    .get('/profile', ({ user }) => authController.getProfile(user), {
      detail: {
        summary: 'Get user profile',
        description: 'Get current authenticated user profile',
        tags: ['Authentication'],
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'User profile retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    user: { type: 'object' }
                  }
                }
              }
            }
          },
          401: {
            description: 'Authentication required'
          }
        }
      }
    });
};
