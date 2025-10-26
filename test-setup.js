#!/usr/bin/env node

/**
 * Test Setup Script for Event Management App
 * This script helps set up test data and verify the application
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function setupTestData() {
  console.log('🚀 Setting up test data...');

  try {
    // Create test users
    const adminPassword = await bcrypt.hash('admin123', 12);
    const organizerPassword = await bcrypt.hash('organizer123', 12);
    const attendeePassword = await bcrypt.hash('attendee123', 12);

    const admin = await prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        email: 'admin@test.com',
        password: adminPassword,
        role: 'ADMIN'
      }
    });

    const organizer = await prisma.user.upsert({
      where: { email: 'organizer@test.com' },
      update: {},
      create: {
        email: 'organizer@test.com',
        password: organizerPassword,
        role: 'ORGANIZER'
      }
    });

    const attendee = await prisma.user.upsert({
      where: { email: 'attendee@test.com' },
      update: {},
      create: {
        email: 'attendee@test.com',
        password: attendeePassword,
        role: 'ATTENDEE'
      }
    });

    console.log('✅ Test users created:');
    console.log(`   Admin: admin@test.com / admin123`);
    console.log(`   Organizer: organizer@test.com / organizer123`);
    console.log(`   Attendee: attendee@test.com / attendee123`);

    // Create test events
    const event1 = await prisma.event.upsert({
      where: { id: 'test-event-1' },
      update: {},
      create: {
        id: 'test-event-1',
        title: 'Tech Meetup 2024',
        description: 'Monthly tech meetup with networking and presentations',
        date: new Date('2024-12-15T18:00:00Z'),
        location: 'Tech Hub, Downtown',
        organizerId: organizer.id,
        approved: true
      }
    });

    const event2 = await prisma.event.upsert({
      where: { id: 'test-event-2' },
      update: {},
      create: {
        id: 'test-event-2',
        title: 'Design Workshop',
        description: 'Learn modern design principles and tools',
        date: new Date('2024-12-20T14:00:00Z'),
        location: 'Design Studio',
        organizerId: organizer.id,
        approved: false
      }
    });

    console.log('✅ Test events created:');
    console.log(`   Event 1: ${event1.title} (Approved)`);
    console.log(`   Event 2: ${event2.title} (Pending)`);

    // Create test RSVPs
    await prisma.rSVP.upsert({
      where: {
        userId_eventId: {
          userId: attendee.id,
          eventId: event1.id
        }
      },
      update: {},
      create: {
        userId: attendee.id,
        eventId: event1.id,
        status: 'GOING'
      }
    });

    console.log('✅ Test RSVPs created');

    console.log('\n🎉 Test data setup complete!');
    console.log('\n📋 Test Credentials:');
    console.log('   Admin: admin@test.com / admin123');
    console.log('   Organizer: organizer@test.com / organizer123');
    console.log('   Attendee: attendee@test.com / attendee123');
    console.log('\n🔗 Test the API endpoints:');
    console.log('   POST /auth/login - Login with test credentials');
    console.log('   GET /api/events - Get all approved events');
    console.log('   POST /api/events - Create new event (Organizer/Admin)');
    console.log('   POST /api/events/:id/rsvp - RSVP to event');
    console.log('   PUT /api/events/:id/approve - Approve event (Admin)');
    console.log('\n🌐 WebSocket:');
    console.log('   Connect to ws://localhost:3000/ws for realtime updates');

  } catch (error) {
    console.error('❌ Error setting up test data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

async function cleanupTestData() {
  console.log('🧹 Cleaning up test data...');

  try {
    // Delete test RSVPs
    await prisma.rSVP.deleteMany({
      where: {
        OR: [
          { eventId: 'test-event-1' },
          { eventId: 'test-event-2' }
        ]
      }
    });

    // Delete test events
    await prisma.event.deleteMany({
      where: {
        OR: [
          { id: 'test-event-1' },
          { id: 'test-event-2' }
        ]
      }
    });

    // Delete test users
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['admin@test.com', 'organizer@test.com', 'attendee@test.com']
        }
      }
    });

    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Error cleaning up test data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Command line interface
const command = process.argv[2];

if (command === 'setup') {
  setupTestData();
} else if (command === 'cleanup') {
  cleanupTestData();
} else {
  console.log('Usage:');
  console.log('  node test-setup.js setup    - Set up test data');
  console.log('  node test-setup.js cleanup  - Clean up test data');
}