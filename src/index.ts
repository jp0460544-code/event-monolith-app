import { Elysia } from 'elysia'
import { swagger } from '@elysiajs/swagger'
import { cors } from '@elysiajs/cors'
import { staticPlugin } from '@elysiajs/static'
import { PrismaClient } from '@prisma/client'

// Initialize Prisma client
const prisma = new PrismaClient()

// Import routes
import authRoutes from './routes/auth.routes'
import eventRoutes from './routes/event.routes'
import { websocketService } from './services/websocket.service'

const app = new Elysia()
  .use(cors())
  .use(swagger({
    documentation: {
      info: {
        title: 'Event Management API',
        version: '1.0.0',
        description: 'A simple monolith event management application with authentication, user roles, and realtime features'
      },
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Events', description: 'Event management endpoints' },
        { name: 'RSVP', description: 'RSVP management endpoints' }
      ]
    }
  }))
  .use(staticPlugin())
  .use(websocketService)
  .use(authRoutes)
  .use(eventRoutes)
  .get('/', () => ({
    message: 'Event Management API',
    version: '1.0.0',
    docs: '/swagger'
  }))
  .listen(process.env.PORT || 3000)

console.log(`🚀 Server is running on http://localhost:${app.server?.port}`)

export default app
