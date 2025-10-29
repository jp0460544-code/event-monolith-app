#!/usr/bin/env node

/**
 * Simple API Test Script for Event Management App
 * This script tests the main API endpoints
 */

const API_BASE = process.env.API_BASE || 'http://localhost:3000';

// Test data
const testUser = {
  email: 'test@example.com',
  password: 'password123',
  role: 'ORGANIZER'
};

const testEvent = {
  title: 'Test Event',
  description: 'This is a test event',
  date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
  location: 'Test Location'
};

let authToken = null;

// Helper function to make HTTP requests
async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
        ...options.headers
      },
      ...options
    });

    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    return { status: 0, data: { error: error.message } };
  }
}

// Test functions
async function testHealthCheck() {
  console.log('🏥 Testing health check...');
  const result = await makeRequest(`${API_BASE}/`);
  
  if (result.status === 200 && result.data.success) {
    console.log('✅ Health check passed');
    return true;
  } else {
    console.log('❌ Health check failed:', result.data);
    return false;
  }
}

async function testSignup() {
  console.log('📝 Testing user signup...');
  const result = await makeRequest(`${API_BASE}/auth/signup`, {
    method: 'POST',
    body: JSON.stringify(testUser)
  });
  
  if (result.status === 201 && result.data.success) {
    console.log('✅ Signup successful');
    return true;
  } else {
    console.log('❌ Signup failed:', result.data);
    return false;
  }
}

async function testLogin() {
  console.log('🔐 Testing user login...');
  const result = await makeRequest(`${API_BASE}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({
      email: testUser.email,
      password: testUser.password
    })
  });
  
  if (result.status === 200 && result.data.success) {
    authToken = result.data.token;
    console.log('✅ Login successful');
    return true;
  } else {
    console.log('❌ Login failed:', result.data);
    return false;
  }
}

async function testCreateEvent() {
  console.log('🎉 Testing event creation...');
  const result = await makeRequest(`${API_BASE}/events`, {
    method: 'POST',
    body: JSON.stringify(testEvent)
  });
  
  if (result.status === 201 && result.data.success) {
    console.log('✅ Event creation successful');
    return result.data.event.id;
  } else {
    console.log('❌ Event creation failed:', result.data);
    return null;
  }
}

async function testGetEvents() {
  console.log('📋 Testing get events...');
  const result = await makeRequest(`${API_BASE}/events`);
  
  if (result.status === 200 && result.data.success) {
    console.log('✅ Get events successful');
    return result.data.events;
  } else {
    console.log('❌ Get events failed:', result.data);
    return [];
  }
}

async function testRSVP(eventId) {
  console.log('✋ Testing RSVP...');
  const result = await makeRequest(`${API_BASE}/rsvp/events/${eventId}`, {
    method: 'POST',
    body: JSON.stringify({ status: 'GOING' })
  });
  
  if (result.status === 200 && result.data.success) {
    console.log('✅ RSVP successful');
    return true;
  } else {
    console.log('❌ RSVP failed:', result.data);
    return false;
  }
}

async function testWebSocket() {
  console.log('🔌 Testing WebSocket connection...');
  
  return new Promise((resolve) => {
    const WebSocket = require('ws');
    const ws = new WebSocket(`${API_BASE.replace('http', 'ws')}/ws`);
    
    let connected = false;
    
    ws.on('open', () => {
      console.log('✅ WebSocket connected');
      connected = true;
      
      // Subscribe to events
      ws.send(JSON.stringify({
        type: 'subscribe',
        channel: 'events'
      }));
      
      // Send ping
      ws.send(JSON.stringify({
        type: 'ping'
      }));
      
      setTimeout(() => {
        ws.close();
        resolve(connected);
      }, 2000);
    });
    
    ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      console.log('📨 WebSocket message:', message.type);
    });
    
    ws.on('error', (error) => {
      console.log('❌ WebSocket error:', error.message);
      resolve(false);
    });
    
    ws.on('close', () => {
      console.log('🔌 WebSocket closed');
    });
  });
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting API tests...\n');
  
  const tests = [
    { name: 'Health Check', fn: testHealthCheck },
    { name: 'User Signup', fn: testSignup },
    { name: 'User Login', fn: testLogin },
    { name: 'Create Event', fn: testCreateEvent },
    { name: 'Get Events', fn: testGetEvents },
    { name: 'WebSocket', fn: testWebSocket }
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      const result = await test.fn();
      results.push({ name: test.name, passed: !!result });
    } catch (error) {
      console.log(`❌ ${test.name} failed with error:`, error.message);
      results.push({ name: test.name, passed: false });
    }
    console.log('');
  }
  
  // Test RSVP if we have events
  if (authToken) {
    const events = await testGetEvents();
    if (events.length > 0) {
      try {
        const rsvpResult = await testRSVP(events[0].id);
        results.push({ name: 'RSVP', passed: rsvpResult });
      } catch (error) {
        console.log('❌ RSVP test failed with error:', error.message);
        results.push({ name: 'RSVP', passed: false });
      }
    }
  }
  
  // Summary
  console.log('📊 Test Summary:');
  console.log('================');
  
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  results.forEach(result => {
    console.log(`${result.passed ? '✅' : '❌'} ${result.name}`);
  });
  
  console.log(`\n🎯 ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('⚠️  Some tests failed');
    process.exit(1);
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('💥 Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = {
  makeRequest,
  testHealthCheck,
  testSignup,
  testLogin,
  testCreateEvent,
  testGetEvents,
  testRSVP,
  testWebSocket
};
