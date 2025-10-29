import { PrismaClient, RSVPStatus } from '@prisma/client';

export interface CreateRSVPData {
  userId: string;
  eventId: string;
  status: RSVPStatus;
}

export interface UpdateRSVPData {
  status: RSVPStatus;
}

export class RSVPService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Create or update RSVP
   */
  async createOrUpdateRSVP(data: CreateRSVPData) {
    return await this.prisma.rSVP.upsert({
      where: {
        userId_eventId: {
          userId: data.userId,
          eventId: data.eventId
        }
      },
      update: {
        status: data.status
      },
      create: data,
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
    });
  }

  /**
   * Get RSVP by user and event
   */
  async getRSVPByUserAndEvent(userId: string, eventId: string) {
    return await this.prisma.rSVP.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId
        }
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
    });
  }

  /**
   * Get all RSVPs for an event
   */
  async getRSVPsByEvent(eventId: string) {
    return await this.prisma.rSVP.findMany({
      where: { eventId },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Get all RSVPs by user
   */
  async getRSVPsByUser(userId: string) {
    return await this.prisma.rSVP.findMany({
      where: { userId },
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
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Delete RSVP
   */
  async deleteRSVP(userId: string, eventId: string) {
    return await this.prisma.rSVP.delete({
      where: {
        userId_eventId: {
          userId,
          eventId
        }
      }
    });
  }

  /**
   * Get RSVP statistics for an event
   */
  async getRSVPStats(eventId: string) {
    const rsvps = await this.prisma.rSVP.findMany({
      where: { eventId },
      select: { status: true }
    });

    const stats = {
      total: rsvps.length,
      going: rsvps.filter(r => r.status === RSVPStatus.GOING).length,
      maybe: rsvps.filter(r => r.status === RSVPStatus.MAYBE).length,
      notGoing: rsvps.filter(r => r.status === RSVPStatus.NOT_GOING).length
    };

    return stats;
  }
}
