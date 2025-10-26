import { Elysia, t } from 'elysia'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { generateToken } from '../utils/jwt.utils'
import { emailService } from '../services/email.service'

const prisma = new PrismaClient()

export const authController = new Elysia()
  .post('/signup', async ({ body, set }) => {
    try {
      const { email, password, role = 'ATTENDEE' } = body as {
        email: string
        password: string
        role?: string
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        set.status = 400
        return {
          error: 'Invalid email format'
        }
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })

      if (existingUser) {
        set.status = 409
        return {
          error: 'User already exists',
          message: 'A user with this email already exists'
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12)

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          role: role as any
        }
      })

      // Send welcome email (mock)
      try {
        await emailService.sendWelcomeEmail(email)
      } catch (emailError) {
        console.log('Email sending failed (mock):', emailError)
      }

      set.status = 201
      return {
        message: 'User created successfully',
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      }
    } catch (error) {
      console.error('Signup error:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to create user'
      }
    }
  }, {
    body: t.Object({
      email: t.String(),
      password: t.String(),
      role: t.Optional(t.String())
    }),
    detail: {
      tags: ['Auth'],
      summary: 'Register a new user',
      description: 'Create a new user account with email and password'
    }
  })
  .post('/login', async ({ body, set }) => {
    try {
      const { email, password } = body as {
        email: string
        password: string
      }

      // Find user
      const user = await prisma.user.findUnique({
        where: { email }
      })

      if (!user) {
        set.status = 401
        return {
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        }
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password)

      if (!isValidPassword) {
        set.status = 401
        return {
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        }
      }

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      })

      set.status = 200
      return {
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      set.status = 500
      return {
        error: 'Internal server error',
        message: 'Failed to login'
      }
    }
  }, {
    body: t.Object({
      email: t.String(),
      password: t.String()
    }),
    detail: {
      tags: ['Auth'],
      summary: 'Login user',
      description: 'Authenticate user and return JWT token'
    }
  })
