# Testing Guide for Event Management App

This guide provides comprehensive testing instructions for the Event Management Monolith Application.

## 🚀 Quick Start Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration:
# DATABASE_URL="postgresql://username:password@localhost:5432/event_monolith_db"
# JWT_SECRET="your-super-secret-jwt-key"
# ETHEREAL_USERNAME="your-ethereal-username"
# ETHEREAL_PASSWORD="your-ethereal-password"
```

### 3. Set Up Database
```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Set up test data
node test-setup.js setup
```

### 4. Start the Server
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## 🧪 Testing Methods

### Method 1: Web Interface (Recommended)
1. Open `http://localhost:3000` in your browser
2. Use the built-in web interface to test all features
3. Test realtime updates by opening multiple browser tabs

### Method 2: Insomnia/Postman
Import the API endpoints and test with HTTP requests

### Method 3: Command Line
Use curl commands for quick testing

## 📋 Test Scenarios

### Authentication Tests

#### 1. User Registration
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "ORGANIZER"
  }'
```

**Expected Response:**
- Status: 201
- Message: "User created successfully"
- Check console for email preview URL

#### 2. User Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Expected Response:**
- Status: 200
- JWT token returned
- User information included

#### 3. Invalid Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "wrongpassword"
  }'
```

**Expected Response:**
- Status: 401
- Error: "Invalid credentials"

### Event Management Tests

#### 1. Get All Events (Unauthenticated)
```bash
curl http://localhost:3000/api/events
```

**Expected Response:**
- Status: 401
- Error: "Unauthorized"

#### 2. Get All Events (Authenticated)
```bash
curl http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
- Status: 200
- List of approved events
- Event details with organizer and RSVP count

#### 3. Create Event (Organizer)
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Event",
    "description": "This is a test event",
    "date": "2024-12-25T18:00:00Z",
    "location": "Test Location"
  }'
```

**Expected Response:**
- Status: 201
- Event created successfully
- Event details returned

#### 4. Create Event (Attendee - Should Fail)
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ATTENDEE_JWT_TOKEN" \
  -d '{
    "title": "Test Event",
    "description": "This is a test event",
    "date": "2024-12-25T18:00:00Z",
    "location": "Test Location"
  }'
```

**Expected Response:**
- Status: 403
- Error: "Forbidden"

#### 5. Update Event
```bash
curl -X PUT http://localhost:3000/api/events/EVENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Updated Event Title",
    "description": "Updated description"
  }'
```

#### 6. Delete Event
```bash
curl -X DELETE http://localhost:3000/api/events/EVENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 7. Approve Event (Admin Only)
```bash
curl -X PUT http://localhost:3000/api/events/EVENT_ID/approve \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

### RSVP Tests

#### 1. RSVP to Event
```bash
curl -X POST http://localhost:3000/api/events/EVENT_ID/rsvp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "GOING"
  }'
```

**Expected Response:**
- Status: 201
- RSVP created/updated successfully

#### 2. Get Event RSVPs
```bash
curl http://localhost:3000/api/events/EVENT_ID/rsvps \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 3. Get User RSVPs
```bash
curl http://localhost:3000/api/users/me/rsvps \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### WebSocket Tests

#### 1. Connect to WebSocket
```javascript
const ws = new WebSocket('ws://localhost:3000/ws');

ws.onopen = function() {
  console.log('Connected to WebSocket');
};

ws.onmessage = function(event) {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};
```

#### 2. Test Realtime Updates
1. Connect to WebSocket
2. Create/update/delete an event in another tab
3. Verify WebSocket receives broadcast message
4. Check that event list updates automatically

## 🔍 Test Data

The test setup script creates the following test users:

- **Admin**: `admin@test.com` / `admin123`
- **Organizer**: `organizer@test.com` / `organizer123`
- **Attendee**: `attendee@test.com` / `attendee123`

## 🎯 Test Checklist

### Authentication
- [ ] User registration works
- [ ] User login works
- [ ] Invalid credentials rejected
- [ ] JWT token validation works
- [ ] Protected routes require authentication

### Authorization
- [ ] Organizers can create events
- [ ] Attendees cannot create events
- [ ] Admins can approve events
- [ ] Users can only update their own events
- [ ] Role-based access control works

### Event Management
- [ ] Create event with valid data
- [ ] Create event with invalid data rejected
- [ ] Update event works
- [ ] Delete event works
- [ ] Get events returns approved events only
- [ ] Event approval works (Admin only)

### RSVP System
- [ ] RSVP to event works
- [ ] Update RSVP status works
- [ ] Get event RSVPs works
- [ ] Get user RSVPs works
- [ ] Cannot RSVP to unapproved events

### Realtime Features
- [ ] WebSocket connection works
- [ ] Event creation broadcasts to clients
- [ ] Event update broadcasts to clients
- [ ] Event deletion broadcasts to clients
- [ ] Event approval broadcasts to clients
- [ ] RSVP updates broadcast to clients

### Email Integration
- [ ] Welcome email sent on signup
- [ ] Email preview URL generated
- [ ] Ethereal integration works

### API Documentation
- [ ] Swagger UI accessible at `/swagger`
- [ ] All endpoints documented
- [ ] Request/response schemas correct
- [ ] Authentication requirements specified

## 🐛 Common Issues & Solutions

### Database Connection Issues
- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check Prisma client is generated

### Authentication Issues
- Verify JWT_SECRET is set
- Check token format in Authorization header
- Ensure token is not expired

### WebSocket Issues
- Check WebSocket URL format
- Verify server supports WebSockets
- Check browser console for errors

### Email Issues
- Verify Ethereal credentials
- Check console for email preview URLs
- Ensure Nodemailer is configured correctly

## 🧹 Cleanup

After testing, clean up test data:

```bash
node test-setup.js cleanup
```

## 📊 Performance Testing

### Load Testing
Use tools like Apache Bench or Artillery to test:

```bash
# Test concurrent requests
ab -n 1000 -c 10 http://localhost:3000/api/events

# Test WebSocket connections
# Use WebSocket load testing tools
```

### Memory Testing
Monitor memory usage during:
- Large event lists
- Multiple WebSocket connections
- Concurrent RSVP operations

## 🔒 Security Testing

### Input Validation
- Test with malformed JSON
- Test with SQL injection attempts
- Test with XSS payloads
- Test with oversized payloads

### Authentication Security
- Test token expiration
- Test invalid token formats
- Test role escalation attempts

### Authorization Security
- Test accessing other users' data
- Test privilege escalation
- Test unauthorized operations

## 📈 Monitoring

Monitor the following during testing:
- Response times
- Memory usage
- WebSocket connection count
- Database query performance
- Error rates

## 🎉 Success Criteria

The application passes testing when:
- All authentication flows work correctly
- Role-based access control is enforced
- Realtime updates work reliably
- API documentation is accurate
- Error handling is graceful
- Performance is acceptable
- Security measures are effective

---

Happy Testing! 🚀

