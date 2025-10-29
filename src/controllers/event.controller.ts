import { Elysia } from 'elysia';
import { z } from 'zod';
import { EventService } from '../services/event.service.js';
import { UserRole } from '@prisma/client';

// Validation schemas
const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description too long'),
  date: z.string().datetime('Invalid date format'),
  location: z.string().min(1, 'Location is required').max(200, 'Location too long')
});

const updateEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  description: z.string().min(1, 'Description is required').max(1000, 'Description too long').optional(),
  date: z.string().datetime('Invalid date format').optional(),
  location: z.string().min(1, 'Location is required').max(200, 'Location too long').optional()
});

export class EventController {
  private eventService: EventService;

  constructor(eventService: EventService) {
    this.eventService = eventService;
  }

  /**
   * Get all approved events
   */
  async getAllEvents(user: any) {
    try {
      const events = await this.eventService.getAllApprovedEvents();
      
      return {
        success: true,
        events,
        count: events.length
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch events'
      };
    }
  }

  /**
   * Get all events (including unapproved) - for admin/organizer
   */
  async getAllEventsAdmin(user: any) {
    try {
      const events = await this.eventService.getAllEvents();
      
      return {
        success: true,
        events,
        count: events.length
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch events'
      };
    }
  }

  /**
   * Get events by organizer
   */
  async getEventsByOrganizer(user: any) {
    try {
      const events = await this.eventService.getEventsByOrganizer(user.id);
      
      return {
        success: true,
        events,
        count: events.length
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch organizer events'
      };
    }
  }

  /**
   * Get event by ID
   */
  async getEventById(params: any, user: any) {
    try {
      const { id } = params;
      const event = await this.eventService.getEventById(id);

      if (!event) {
        return {
          success: false,
          message: 'Event not found'
        };
      }

      // Only show unapproved events to organizer or admin
      if (!event.approved && event.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return {
          success: false,
          message: 'Event not found'
        };
      }

      return {
        success: true,
        event
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch event'
      };
    }
  }

  /**
   * Create a new event
   */
  async createEvent(body: any, user: any) {
    try {
      const validatedData = createEventSchema.parse(body);
      
      const eventData = {
        ...validatedData,
        date: new Date(validatedData.date),
        organizerId: user.id
      };

      const event = await this.eventService.createEvent(eventData);

      return {
        success: true,
        message: 'Event created successfully',
        event
      };
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return {
          success: false,
          message: 'Validation error',
          errors: error.errors
        };
      }

      return {
        success: false,
        message: error.message || 'Failed to create event'
      };
    }
  }

  /**
   * Update an event
   */
  async updateEvent(params: any, body: any, user: any) {
    try {
      const { id } = params;
      const validatedData = updateEventSchema.parse(body);

      const updateData: any = {};
      if (validatedData.title) updateData.title = validatedData.title;
      if (validatedData.description) updateData.description = validatedData.description;
      if (validatedData.date) updateData.date = new Date(validatedData.date);
      if (validatedData.location) updateData.location = validatedData.location;

      const event = await this.eventService.updateEvent(id, updateData, user.id, user.role);

      return {
        success: true,
        message: 'Event updated successfully',
        event
      };
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return {
          success: false,
          message: 'Validation error',
          errors: error.errors
        };
      }

      return {
        success: false,
        message: error.message || 'Failed to update event'
      };
    }
  }

  /**
   * Delete an event
   */
  async deleteEvent(params: any, user: any) {
    try {
      const { id } = params;
      await this.eventService.deleteEvent(id, user.id, user.role);

      return {
        success: true,
        message: 'Event deleted successfully'
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to delete event'
      };
    }
  }

  /**
   * Approve an event (admin only)
   */
  async approveEvent(params: any, user: any) {
    try {
      const { id } = params;
      const event = await this.eventService.approveEvent(id);

      return {
        success: true,
        message: 'Event approved successfully',
        event
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to approve event'
      };
    }
  }
}
