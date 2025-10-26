import { Elysia, t } from 'elysia'
import { PrismaClient } from '@prisma/client'
import { requireAuth, requireRole } from '../middleware/auth.middleware'
import { broadcastEventUpdate, broadcastEventApproval } from '../services/websocket.service'

const prisma = new PrismaClient()

export const eventController = new Elysia()
  .use(requireAuth)
  .get('/events', async ({ user, set }) => {
    try {
      const events = await prisma.event.findMany({
        where: {
          approved: true        }
        include: {
          organizer: {
            select: {
              id: true,
              email: true
            }
          },
          rsvps: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true
                }
              }
            }
          }
        },
        orderBy: {
          date: 'asc'
        }
      })

      return {
        events: events.map(event => ({
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.date,
          location: event.location,
          organizer: event.organizer,
          rsvpCount: event.rsvps.length,
          createdAt: event.createdAt
        }))
      }
    } catch (error) {
      console.error('Error fetching events:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to fetch events'
      }
    }
  }, {
    detail: {
      tags: ['Events'],
      summary: 'Get all approved events',
      description: 'Retrieve all approved events with organizer and RSVP information'
    }
  })
  .post('/events', async ({ body, user, set }) => {
    try {
      const { title, description, date, location } = body as {
        title: string
        description: string
        date: string
        location: string
      }

      // Validate required fields
      if (!title || !description || !date || !location) {
        set.status = 400
        return {
          error: 'Missing required fields',
          message: 'Title, description, date, and location are required'
        }
      }

      // Validate date
      const eventDate = new Date(date)
      if (isNaN(eventDate.getTime())) {
        set.status = 400
        return {
          error: 'Invalid date format',
          message: 'Please provide a valid date'
        }
      }

      // Check if date is in the future
      if (eventDate <= new Date()) {
        set.status = 400
        return {
          error: 'Invalid date',
          message: 'Event date must be in the future'
        }
      }

      const event = await prisma.event.create({
        data: {
          title,
          description,
          date: eventDate,
          location,
          organizerId: user!.userId,
          approved: user!.role === 'ADMIN' // Auto-approve for admins
        },
        include: {
          organizer: {
            select: {
              id: true,
              email: true
            }
          }
        }
      })

      // Broadcast event creation
      broadcastEventUpdate(event, 'created')

      set.status = 201
      return {
        message: 'Event created successfully',
        event: {
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.date,
          location: event.location,
          organizer: event.organizer,
          approved: event.approved,
          createdAt: event.createdAt
        }
      }
    } catch (error) {
      console.error('Error creating event:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to create event'
      }
    }
  }, {
    use: requireRole(['ORGANIZER', 'ADMIN']),
    body: t.Object({
      title: t.String(),
      description: t.String(),
      date: t.String(),
      location: t.String()
    }),
    detail: {
      tags: ['Events'],
      summary: 'Create a new event',
      description: 'Create a new event (requires ORGANIZER or ADMIN role)'
    }
  })
  .put('/events/:id', async ({ params, body, user, set }) => {
    try {
      const { id } = params as { id: string }
      const { title, description, date, location } = body as {
        title?: string
        description?: string
        date?: string
        location?: string
      }

      // Find the event
      const existingEvent = await prisma.event.findUnique({
        where: { id },
        include: { organizer: true }
      })

      if (!existingEvent) {
        set.status = 404
        return {
          error: 'Event not found',
          message: 'The specified event does not exist'
        }
      }

      // Check permissions (organizer or admin)
      if (existingEvent.organizerId !== user!.userId && user!.role !== 'ADMIN') {
        set.status = 403
        return {
          error: 'Forbidden',
          message: 'You can only update events you organized'
        }
      }

      // Validate date if provided
      let eventDate = existingEvent.date
      if (date) {
        eventDate = new Date(date)
        if (isNaN(eventDate.getTime())) {
          set.status = 400
          return {
            error: 'Invalid date format',
            message: 'Please provide a valid date'
          }
        }
      }

      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          title: title || existingEvent.title,
          description: description || existingEvent.description,
          date: eventDate,
          location: location || existingEvent.location
        },
        include: {
          organizer: {
            select: {
              id: true,
              email: true
            }
          }
        }
      })

      // Broadcast event update
      broadcastEventUpdate(updatedEvent, 'updated')

      return {
        message: 'Event updated successfully',
        event: {
          id: updatedEvent.id,
          title: updatedEvent.title,
          description: updatedEvent.description,
          date: updatedEvent.date,
          location: updatedEvent.location,
          organizer: updatedEvent.organizer,
          approved: updatedEvent.approved,
          createdAt: updatedEvent.createdAt
        }
      }
    } catch (error) {
      console.error('Error updating event:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to update event'
      }
    }
  }, {
    use: requireRole(['ORGANIZER', 'ADMIN']),
    params: t.Object({
      id: t.String()
    }),
    body: t.Object({
      title: t.Optional(t.String()),
      description: t.Optional(t.String()),
      date: t.Optional(t.String()),
      location: t.Optional(t.String())
    }),
    detail: {
      tags: ['Events'],
      summary: 'Update an event',
      description: 'Update an existing event (requires ORGANIZER or ADMIN role)'
    }
  })
  .delete('/events/:id', async ({ params, user, set }) => {
    try {
      const { id } = params as { id: string }

      // Find the event
      const existingEvent = await prisma.event.findUnique({
        where: { id },
        include: { organizer: true }
      })

      if (!existingEvent) {
        set.status = 404
        return {
          error: 'Event not found',
          message: 'The specified event does not exist'
        }
      }

      // Check permissions (organizer or admin)
      if (existingEvent.organizerId !== user!.userId && user!.role !== 'ADMIN') {
        set.status = 403
        return {
          error: 'Forbidden',
          message: 'You can only delete events you organized'
        }
      }

      await prisma.event.delete({
        where: { id }
      })

      // Broadcast event deletion
      broadcastEventUpdate(existingEvent, 'deleted')

      return {
        message: 'Event deleted successfully'
      }
    } catch (error) {
      console.error('Error deleting event:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to delete event'
      }
    }
  }, {
    use: requireRole(['ORGANIZER', 'ADMIN']),
    params: t.Object({
      id: t.String()
    }),
    detail: {
      tags: ['Events'],
      summary: 'Delete an event',
      description: 'Delete an existing event (requires ORGANIZER or ADMIN role)'
    }
  })
  .put('/events/:id/approve', async ({ params, user, set }) => {
    try {
      const { id } = params as { id: string }

      // Find the event
      const existingEvent = await prisma.event.findUnique({
        where: { id }
      })

      if (!existingEvent) {
        set.status = 404
        return {
          error: 'Event not found',
          message: 'The specified event does not exist'
        }
      }

      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          approved: true
        },
        include: {
          organizer: {
            select: {
              id: true,
              email: true
            }
          }
        }
      })

      // Broadcast event approval
      broadcastEventApproval(updatedEvent)

      return {
        message: 'Event approved successfully',
        event: {
          id: updatedEvent.id,
          title: updatedEvent.title,
          description: updatedEvent.description,
          date: updatedEvent.date,
          location: updatedEvent.location,
          organizer: updatedEvent.organizer,
          approved: updatedEvent.approved,
          createdAt: updatedEvent.createdAt
        }
      }
    } catch (error) {
      console.error('Error approving event:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to approve event'
      }
    }
  }, {
    use: requireRole(['ADMIN']),
    params: t.Object({
      id: t.String()
    }),
    detail: {
      tags: ['Events'],
      summary: 'Approve an event',
      description: 'Approve an event (requires ADMIN role)'
    }
  })
