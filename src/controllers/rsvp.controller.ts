import { Elysia, t } from 'elysia'
import { PrismaClient } from '@prisma/client'
import { requireAuth } from '../middleware/auth.middleware'
import { broadcastRSVPUpdate } from '../services/createwebsocket.service'

const prisma = new PrismaClient()

export const rsvpController = new Elysia()
  .use(requireAuth)
  .post('/events/:id/rsvp', async ({ params, body, user, set }) => {
    try {
      const { id: eventId } = params as { id: string }
      const { status } = body as { status: string }

      // Validate RSVP status
      const validStatuses = ['GOING', 'MAYBE', 'NOT_GOING']
      if (!validStatuses.includes(status)) {
        set.status = 400
        return {
          error: 'Invalid RSVP status',
          message: 'Status must be one of: GOING, MAYBE, NOT_GOING'
        }
      }

      // Check if event exists
      const event = await prisma.event.findUnique({
        where: { id: eventId }
      })

      if (!event) {
        set.status = 404
        return {
          error: 'Event not found',
          message: 'The specified event does not exist'
        }
      }

      // Check if event is approved
      if (!event.approved) {
        set.status = 400
        return {
          error: 'Event not approved',
          message: 'You can only RSVP to approved events'
        }
      }

      // Upsert RSVP (create or update)
      const rsvp = await prisma.rSVP.upsert({
        where: {
          userId_eventId: {
            userId: user!.userId,
            eventId: eventId
          }
        },
        update: {
          status: status as any
        },
        create: {
          userId: user!.userId,
          eventId: eventId,
          status: status as any
        },
        include: {
          user: {
            select: {
              id: true,
              email: true
            }
          },
          event: {
            select: {
              id: true,
              title: true,
              date: true,
              location: true
            }
          }
        }
      })

      // Broadcast RSVP update
      broadcastRSVPUpdate(rsvp, event, 'updated')

      set.status = 201
      return {
        message: 'RSVP updated successfully',
        rsvp: {
          id: rsvp.id,
          status: rsvp.status,
          user: rsvp.user,
          event: rsvp.event,
          createdAt: rsvp.createdAt
        }
      }
    } catch (error) {
      console.error('Error creating/updating RSVP:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to update RSVP'
      }
    }
  }, {
    params: t.Object({
      id: t.String()
    }),
    body: t.Object({
      status: t.String()
    }),
    detail: {
      tags: ['RSVP'],
      summary: 'RSVP to an event',
      description: 'Create or update RSVP for an event'
    }
  })
  .get('/events/:id/rsvps', async ({ params, user, set }) => {
    try {
      const { id: eventId } = params as { id: string }

      // Check if event exists
      const event = await prisma.event.findUnique({
        where: { id: eventId }
      })

      if (!event) {
        set.status = 404
        return {
          error: 'Event not found',
          message: 'The specified event does not exist'
        }
      }

      // Get all RSVPs for the event
      const rsvps = await prisma.rSVP.findMany({
        where: { eventId },
        include: {
          user: {
            select: {
              id: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      // Group RSVPs by status
      const rsvpsByStatus = rsvps.reduce((acc, rsvp) => {
        if (!acc[rsvp.status]) {
          acc[rsvp.status] = []
        }
        acc[rsvp.status].push({
          id: rsvp.id,
          user: rsvp.user,
          createdAt: rsvp.createdAt
        })
        return acc
      }, {} as Record<string, any[]>)

      return {
        event: {
          id: event.id,
          title: event.title,
          date: event.date,
          location: event.location
        },
        rsvps: rsvpsByStatus,
        totalRsvps: rsvps.length
      }
    } catch (error) {
      console.error('Error fetching RSVPs:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to fetch RSVPs'
      }
    }
  }, {
    params: t.Object({
      id: t.String()
    }),
    detail: {
      tags: ['RSVP'],
      summary: 'Get RSVPs for an event',
      description: 'Retrieve all RSVPs for a specific event'
    }
  })
  .get('/users/me/rsvps', async ({ user, set }) => {
    try {
      const rsvps = await prisma.rSVP.findMany({
        where: { userId: user!.userId },
        include: {
          event: {
            select: {
              id: true,
              title: true,
              description: true,
              date: true,
              location: true,
              approved: true,
              organizer: {
                select: {
                  id: true,
                  email: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return {
        rsvps: rsvps.map(rsvp => ({
          id: rsvp.id,
          status: rsvp.status,
          event: rsvp.event,
          createdAt: rsvp.createdAt
        }))
      }
    } catch (error) {
      console.error('Error fetching user RSVPs:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to fetch user RSVPs'
      }
    }
  }, {
    detail: {
      tags: ['RSVP'],
      summary: 'Get user RSVPs',
      description: 'Retrieve all RSVPs for the authenticated user'
    }
  })
