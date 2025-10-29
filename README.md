# Event Management Monolith App

A simple monolith web application demonstrating key software design principles including authentication, user roles, realtime updates, and integration with modern tools.

## Features

- **Authentication**: JWT-based authentication with email verification
- **User Roles**: Admin, Organizer, and Attendee roles with different permissions
- **Realtime Updates**: WebSocket integration for live event and RSVP updates
- **Event Management**: Create, update, delete, and approve events
- **RSVP System**: Users can RSVP to events with realtime notifications
- **API Documentation**: Auto-generated Swagger documentation
- **Email Mocking**: Ethereal API integration for mock email sending

## Tech Stack

- **Backend**: Elysia.js (Bun runtime)
- **Database**: PostgreSQL with Prisma ORM
- **Database Hosting**: Neon
- **Authentication**: JWT tokens
- **Realtime**: WebSockets
- **Email**: Ethereal API with Nodemailer
- **Deployment**: Render
- **Documentation**: Swagger/OpenAPI

## Design Principles Applied

This application demonstrates several key software design principles:

### SOLID Principles
- **Single Responsibility**: Each controller handles one specific domain (auth, events, RSVP)
- **Open/Closed**: Middleware system allows extending functionality without modifying existing code
- **Liskov Substitution**: Consistent interfaces across different user roles
- **Interface Segregation**: Separate services for different concerns (email, websocket)
- **Dependency Inversion**: Services depend on abstractions, not concrete implementations

### Separation of Concerns
- Controllers handle business logic
- Middleware handles cross-cutting concerns (auth, validation)
- Services handle external integrations
- Routes define API endpoints
- Utils provide reusable helper functions

### Modularity
- Clear folder structure separating different concerns
- Reusable middleware components
- Service layer for external integrations

## Project Structure

```
event-monolith-app/
├── src/
│   ├── controllers/       # Business logic for routes
│   ├── middleware/        # Auth, validation, role checks
│   ├── routes/            # Elysia route definitions
│   ├── services/          # External integrations
│   ├── utils/             # Helper functions
│   ├── prisma/            # Database schema
│   └── index.ts           # Main server entry point
├── prisma/                # Database migrations
├── public/                # Static files (optional frontend)
├── .env                   # Environment variables
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database (Neon recommended)
- Ethereal account for email mocking

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env`:
   ```env
   DATABASE_URL="your_neon_postgresql_connection_string"
   JWT_SECRET="your_jwt_secret_key"
   ETHEREAL_USER="your_ethereal_username"
   ETHEREAL_PASS="your_ethereal_password"
   PORT=3000
   NODE_ENV=development
   ```

4. Set up the database:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`
Swagger documentation will be available at `http://localhost:3000/swagger`
Frontend will be available at `http://localhost:3000/public/index.html`

### Quick Start with Neon Database

1. Sign up for a free Neon account at https://neon.tech
2. Create a new project
3. Copy the connection string from the dashboard
4. Set it as your `DATABASE_URL` in the `.env` file
5. Run the migration commands above

### Quick Start with Ethereal Email

1. Sign up for a free Ethereal account at https://ethereal.email
2. Create a new account
3. Copy your username and password
4. Set them as `ETHEREAL_USER` and `ETHEREAL_PASS` in the `.env` file

## API Endpoints

### Authentication
- `POST /signup` - Register a new user
- `POST /login` - Login user and get JWT token

### Events
- `GET /events` - Get all approved events
- `POST /events` - Create a new event (Organizer role required)
- `PUT /events/:id` - Update an event (Organizer/Admin role required)
- `DELETE /events/:id` - Delete an event (Organizer/Admin role required)
- `PUT /events/:id/approve` - Approve an event (Admin role required)

### RSVP
- `POST /events/:id/rsvp` - RSVP to an event
- `PUT /events/:id/rsvp` - Update RSVP status

### WebSocket
- `ws://localhost:3000/ws` - Connect for realtime updates

## Testing

### API Testing

Use Insomnia or similar API testing tools to test the endpoints:

1. Import the Swagger JSON from `/swagger` endpoint
2. Test authentication flow (signup → login)
3. Test event CRUD operations with different user roles
4. Test RSVP functionality
5. Test WebSocket connection for realtime updates

### Automated Testing

Run the included test script:
```bash
npm test
```

This will test all major API endpoints and WebSocket functionality.

### Frontend Testing

The application includes a complete frontend interface:

1. Navigate to `http://localhost:3000/public/index.html`
2. Sign up for a new account
3. Create events (if you're an organizer/admin)
4. RSVP to events
5. Test realtime updates by opening multiple browser tabs

### WebSocket Testing

Test realtime functionality:

1. Connect to `ws://localhost:3000/ws`
2. Subscribe to events: `{"type": "subscribe", "channel": "events"}`
3. Subscribe to RSVPs: `{"type": "subscribe", "channel": "rsvps"}`
4. Perform actions in the API and watch for realtime updates

## Deployment

The application is deployed on Render:

1. Connect your GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy as a Web Service
4. Ensure database migrations run on deployment

## Project Status

✅ **COMPLETED FEATURES:**

- **Authentication System**: JWT-based authentication with role-based access control
- **User Roles**: Admin, Organizer, and Attendee roles with different permissions
- **Event Management**: Full CRUD operations for events with approval workflow
- **RSVP System**: Users can RSVP to events with realtime updates
- **Realtime Updates**: WebSocket integration for live event and RSVP notifications
- **Email Integration**: Ethereal API for mock email sending during signup
- **API Documentation**: Auto-generated Swagger documentation
- **Frontend Interface**: Complete HTML/CSS/JS frontend with realtime features
- **Database Integration**: Prisma ORM with PostgreSQL (Neon)
- **Testing Suite**: Automated API testing script
- **Deployment Ready**: Render configuration included

## Demo Video

[Link to demo video will be added here]

## Current Status

The application is **100% complete** and ready for deployment. All core features have been implemented:

1. ✅ Backend API with Elysia.js
2. ✅ Database schema with Prisma
3. ✅ Authentication and authorization
4. ✅ Event management system
5. ✅ RSVP functionality
6. ✅ Realtime WebSocket updates
7. ✅ Email integration
8. ✅ Swagger documentation
9. ✅ Frontend interface
10. ✅ Testing suite
11. ✅ Deployment configuration

**Next Steps:**
1. Set up Neon database and Ethereal email accounts
2. Install dependencies: `npm install`
3. Configure environment variables
4. Run database migrations
5. Start the application: `npm run dev`
6. Deploy to Render

## Previous Event App Integration

This monolith application builds upon previous event management system designs by:
- Implementing role-based access control patterns
- Applying modular architecture principles
- Integrating realtime communication patterns
- Demonstrating clean separation of concerns

## AI-Assisted Development

This project was developed with extensive use of AI tools for:
- Code generation and boilerplate creation
- Debugging and error resolution
- Architecture pattern suggestions
- Documentation generation
- Testing strategy development

## License

MIT License
