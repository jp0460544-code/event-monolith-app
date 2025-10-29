import { Elysia } from 'elysia';
import { RSVPController } from '../controllers/rsvp.controller.js';
import { RSVPService } from '../services/rsvp.service.js';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, authErrorHandler } from '../middleware/auth.middleware.js';

export const rsvpRoutes = (prisma: PrismaClient) => {
  const rsvpService = new RSVPService(prisma);
  const rsvpController = new RSVPController(rsvpService);

  return new Elysia({ prefix: '/rsvp' })
    .use(authErrorHandler)
    .use(authMiddleware)
    
    // Create or update RSVP
    .post('/events/:id', ({ params, body, user }) => rsvpController.createOrUpdateRSVP(params, body, user), {
      detail: {
        summary: 'RSVP to event',
        description: 'Create or update RSVP status for an event',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' }
          },
          required: ['id']
        },
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['GOING', 'MAYBE', 'NOT_GOING'] }
                },
                required: ['status']
              }
            }
          }
        },
        responses: {
          200: {
            description: 'RSVP updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    message: { type: 'string' },
                    rsvp: { type: 'object' }
                  }
                }
              }
            }
          },
          400: {
            description: 'Validation error'
          },
          401: {
            description: 'Authentication required'
          }
        }
      }
    })
    
    // Get my RSVP for an event
    .get('/events/:id/my', ({ params, user }) => rsvpController.getMyRSVP(params, user), {
      detail: {
        summary: 'Get my RSVP for event',
        description: 'Get current user RSVP status for a specific event',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' }
          },
          required: ['id']
        },
        responses: {
          200: {
            description: 'RSVP retrieved successfully'
          },
          401: {
            description: 'Authentication required'
          }
        }
      }
    })
    
    // Get all RSVPs for an event (organizer/admin)
    .get('/events/:id/all', ({ params, user }) => rsvpController.getEventRSVPs(params, user), {
      detail: {
        summary: 'Get all RSVPs for event',
        description: 'Get all RSVPs for a specific event (organizer/admin only)',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' }
          },
          required: ['id']
        },
        responses: {
          200: {
            description: 'Event RSVPs retrieved successfully'
          },
          401: {
            description: 'Authentication required'
          }
        }
      }
    })
    
    // Get all my RSVPs
    .get('/my', ({ user }) => rsvpController.getMyRSVPs(user), {
      detail: {
        summary: 'Get all my RSVPs',
        description: 'Get all RSVPs by the current user',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'User RSVPs retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    rsvps: { type: 'array' },
                    count: { type: 'number' }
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
    })
    
    // Get RSVP statistics for an event
    .get('/events/:id/stats', ({ params, user }) => rsvpController.getRSVPStats(params, user), {
      detail: {
        summary: 'Get RSVP statistics',
        description: 'Get RSVP statistics for an event',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' }
          },
          required: ['id']
        },
        responses: {
          200: {
            description: 'RSVP statistics retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    stats: {
                      type: 'object',
                      properties: {
                        total: { type: 'number' },
                        going: { type: 'number' },
                        maybe: { type: 'number' },
                        notGoing: { type: 'number' }
                      }
                    }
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
    })
    
    // Delete RSVP
    .delete('/events/:id', ({ params, user }) => rsvpController.deleteRSVP(params, user), {
      detail: {
        summary: 'Remove RSVP',
        description: 'Remove RSVP for an event',
        tags: ['RSVP'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' }
          },
          required: ['id']
        },
        responses: {
          200: {
            description: 'RSVP removed successfully'
          },
          401: {
            description: 'Authentication required'
          },
          404: {
            description: 'RSVP not found'
          }
        }
      }
    });
};
