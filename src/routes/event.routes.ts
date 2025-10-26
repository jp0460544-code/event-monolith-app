import { Elysia } from 'elysia'
import { eventController } from '../controllers/event.controller'
import { rsvpController } from '../controllers/rsvp.controller'

export default new Elysia()
  .group('/api', (app) => 
    app
      .use(eventController)
      .use(rsvpController)
  )
