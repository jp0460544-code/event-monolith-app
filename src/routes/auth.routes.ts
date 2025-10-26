import { Elysia } from 'elysia'
import { authController } from '../controllers/auth.controller'

export default new Elysia()
  .group('/auth', (app) => app.use(authController))
