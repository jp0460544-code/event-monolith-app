# Event Management Monolith Application

A simple monolith web application demonstrating key software design principles, including authentication, user roles, realtime updates, and integration with modern tools.

## 🚀 Features

- **User Authentication**: JWT-based authentication with email/password
- **User Roles**: ADMIN, ORGANIZER, ATTENDEE with role-based access control
- **Event Management**: Create, update, delete, and approve events
- **RSVP System**: Users can RSVP to events with status (GOING, MAYBE, NOT_GOING)
- **Realtime Updates**: WebSocket-based live updates for events and RSVPs
- **Email Integration**: Mock email service using Ethereal API
- **API Documentation**: Auto-generated Swagger documentation
- **Database**: PostgreSQL with Prisma ORM

## 🏗️ Architecture & Design Principles

This application follows several key software design principles:

### SOLID Principles
- **Single Responsibility**: Each controller handles specific business logic
- **Open/Closed**: Middleware system allows extension without modification
- **Liskov Substitution**: Consistent interfaces across controllers
- **Interface Segregation**: Focused middleware for specific concerns
- **Dependency Inversion**: Services abstracted from controllers

### Separation of Concerns
- **Controllers**: Handle business logic and request/response
- **Middleware**: Cross-cutting concerns (auth, validation)
- **Services**: External integrations (email, websockets)
- **Utils**: Helper functions and utilities
- **Routes**: API endpoint definitions

### Modularity
- Clean folder structure with logical separation
- Reusable middleware components
- Service-based architecture for external integrations

## 🛠️ Tech Stack

- **Backend**: Elysia.js (Bun-compatible web framework)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Realtime**: WebSocket support via Elysia.js
- **Email**: Nodemailer with Ethereal API
- **Documentation**: Swagger/OpenAPI via Elysia Swagger plugin
- **Deployment**: Render.com

## 📁 Project Structure

```
event-monolith-app/
├── src/
│   ├── controllers/       # Business logic handlers
│   │   ├── auth.controller.ts
│   │   ├── event.controller.ts
│   │   └── rsvp.controller.ts
│   ├── middleware/        # Cross-cutting concerns
│   │   └── auth.middleware.ts
│   ├── routes/           # API route definitions
│   │   ├── auth.routes.ts
│   │   └── event.routes.ts
│   ├── services/         # External integrations
│   │   ├── email.service.ts
│   │   └── websocket.service.ts
│   ├── utils/            # Helper functions
│   │   └── jwt.utils.ts
│   ├── prisma/           # Database schema
│   │   └── schema.prisma
│   └── index.ts          # Main server entry point
├── prisma/               # Database migrations
├── public/              # Static files
├── .env.example         # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database (or Neon account)
- Ethereal account for email testing

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd event-monolith-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/event_monolith_db"
   JWT_SECRET="your-super-secret-jwt-key"
   ETHEREAL_USERNAME="your-ethereal-username"
   ETHEREAL_PASSWORD="your-ethereal-password"
   PORT=3000
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run database migrations
   npm run db:migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: `http://localhost:3000/swagger`
- **API Root**: `http://localhost:3000/`

### Key Endpoints

#### Authentication
- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login and get JWT token

#### Events
- `GET /api/events` - Get all approved events
- `POST /api/events` - Create a new event (ORGANIZER/ADMIN)
- `PUT /api/events/:id` - Update an event (ORGANIZER/ADMIN)
- `DELETE /api/events/:id` - Delete an event (ORGANIZER/ADMIN)
- `PUT /api/events/:id/approve` - Approve an event (ADMIN)

#### RSVP
- `POST /api/events/:id/rsvp` - RSVP to an event
- `GET /api/events/:id/rsvps` - Get RSVPs for an event
- `GET /api/users/me/rsvps` - Get user's RSVPs

#### WebSocket
- `WS /ws` - Connect for realtime updates

## 🔐 User Roles & Permissions

### ADMIN
- Can approve events
- Can create, update, delete any event
- Can view all events (approved and pending)

### ORGANIZER
- Can create, update, delete their own events
- Can view all approved events
- Events require admin approval (unless created by admin)

### ATTENDEE
- Can view approved events
- Can RSVP to events
- Cannot create or manage events

## 🔄 Realtime Features

The application includes WebSocket support for realtime updates:

- **Event Updates**: Broadcast when events are created, updated, deleted, or approved
- **RSVP Updates**: Broadcast when users RSVP to events
- **Connection Management**: Automatic client connection handling

Connect to `ws://localhost:3000/ws` to receive realtime updates.

## 🧪 Testing

### Using Insomnia/Postman

1. **Register a user**
   ```json
   POST /auth/signup
   {
     "email": "test@example.com",
     "password": "password123",
     "role": "ORGANIZER"
   }
   ```

2. **Login**
   ```json
   POST /auth/login
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```

3. **Create an event** (use JWT token in Authorization header)
   ```json
   POST /api/events
   Authorization: Bearer <your-jwt-token>
   {
     "title": "Tech Meetup",
     "description": "Monthly tech meetup",
     "date": "2024-12-01T18:00:00Z",
     "location": "Tech Hub"
   }
   ```

4. **RSVP to an event**
   ```json
   POST /api/events/<event-id>/rsvp
   Authorization: Bearer <your-jwt-token>
   {
     "status": "GOING"
   }
   ```

### WebSocket Testing

Connect to `ws://localhost:3000/ws` and perform actions to see realtime updates.

## 🚀 Deployment

### Deploy to Render

1. **Create a Render account** and connect your GitHub repository

2. **Set up environment variables** in Render dashboard:
   - `DATABASE_URL`: Your Neon PostgreSQL connection string
   - `JWT_SECRET`: A secure random string
   - `ETHEREAL_USERNAME`: Your Ethereal username
   - `ETHEREAL_PASSWORD`: Your Ethereal password

3. **Deploy settings**:
   - Build Command: `npm run build`
   - Start Command: `npm start`
   - Environment: Node.js

4. **Database setup**:
   ```bash
   # Run migrations on production
   npm run db:deploy
   ```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:deploy` - Deploy migrations to production
- `npm run db:studio` - Open Prisma Studio

### Database Management

```bash
# Create a new migration
npx prisma migrate dev --name migration-name

# Reset database (development only)
npx prisma migrate reset

# View database in Prisma Studio
npm run db:studio
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎯 Design Principles Applied

This application demonstrates several software design principles:

1. **Modularity**: Clean separation of concerns across different layers
2. **Scalability**: Service-based architecture allows for easy scaling
3. **Maintainability**: Consistent code structure and clear responsibilities
4. **Testability**: Dependency injection and service abstraction
5. **Security**: JWT authentication, role-based access control, password hashing
6. **Performance**: Efficient database queries with Prisma ORM
7. **User Experience**: Realtime updates and comprehensive API documentation

## 🔗 Links

- **Live Demo**: [Your Render URL]
- **API Documentation**: [Your Render URL]/swagger
- **GitHub Repository**: [Your GitHub URL]

---

Built with ❤️ using modern web technologies and software design principles.