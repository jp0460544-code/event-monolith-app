import { PrismaClient, UserRole, RSVPStatus } from '@prisma/client';

export interface CreateEventData {
  title: string;
  description: string;
  date: Date;
  location: string;
  organizerId: string;
}

export interface UpdateEventData {
  title?: string;
  description?: string;
  date?: Date;
  location?: string;
}

export class EventService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Get all approved events
   */
  async getAllApprovedEvents() {
    return await this.prisma.event.findMany({
      where: { approved: true },
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });
  }

  /**
   * Get all events (including unapproved) - for admin/organizer
   */
  async getAllEvents() {
    return await this.prisma.event.findMany({
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Get events by organizer
   */
  async getEventsByOrganizer(organizerId: string) {
    return await this.prisma.event.findMany({
      where: { organizerId },
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Get event by ID
   */
  async getEventById(eventId: string) {
    return await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      }
    });
  }

  /**
   * Create a new event
   */
  async createEvent(data: CreateEventData) {
    return await this.prisma.event.create({
      data,
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        rsvps: true,
        _count: {
          select: {
            rsvps: true
          }
        }
      }
    });
  }

  /**
   * Update an event
   */
  async updateEvent(eventId: string, data: UpdateEventData, userId: string, userRole: UserRole) {
    // Check if user can update this event
    const event = await this.prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      throw new Error('Event not found');
    }

    // Only organizer can update their own events, or admin can update any event
    if (event.organizerId !== userId && userRole !== UserRole.ADMIN) {
      throw new Error('You can only update your own events');
    }

    return await this.prisma.event.update({
      where: { id: eventId },
      data,
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      }
    });
  }

  /**
   * Delete an event
   */
  async deleteEvent(eventId: string, userId: string, userRole: UserRole) {
    // Check if user can delete this event
    const event = await this.prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      throw new Error('Event not found');
    }

    // Only organizer can delete their own events, or admin can delete any event
    if (event.organizerId !== userId && userRole !== UserRole.ADMIN) {
      throw new Error('You can only delete your own events');
    }

    // Delete associated RSVPs first
    await this.prisma.rSVP.deleteMany({
      where: { eventId }
    });

    // Delete the event
    return await this.prisma.event.delete({
      where: { id: eventId }
    });
  }

  /**
   * Approve an event (admin only)
   */
  async approveEvent(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      throw new Error('Event not found');
    }

    return await this.prisma.event.update({
      where: { id: eventId },
      data: { approved: true },
      include: {
        organizer: {
          select: {
            id: true,
            email: true,
            role: true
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
        },
        _count: {
          select: {
            rsvps: true
          }
        }
      }
    });
  }
}
