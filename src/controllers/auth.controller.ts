import { Elysia } from 'elysia';
import { z } from 'zod';
import { AuthService } from '../services/auth.service.js';
import { EmailService } from '../services/email.service.js';
import { UserRole } from '@prisma/client';

// Validation schemas
const signupSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.nativeEnum(UserRole).optional().default(UserRole.ATTENDEE)
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

export class AuthController {
  private authService: AuthService;
  private emailService: EmailService;

  constructor(authService: AuthService, emailService: EmailService) {
    this.authService = authService;
    this.emailService = emailService;
  }

  /**
   * Register a new user
   */
  async signup(body: any) {
    try {
      const { email, password, role } = signupSchema.parse(body);

      // Register user
      const user = await this.authService.register(email, password, role);

      // Send welcome email
      const emailResult = await this.emailService.sendWelcomeEmail(email, role);

      return {
        success: true,
        message: 'User registered successfully',
        user,
        emailSent: emailResult.success,
        emailPreviewUrl: emailResult.previewUrl
      };
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return {
          success: false,
          message: 'Validation error',
          errors: error.errors
        };
      }

      return {
        success: false,
        message: error.message || 'Registration failed'
      };
    }
  }

  /**
   * Login user
   */
  async login(body: any) {
    try {
      const { email, password } = loginSchema.parse(body);

      const result = await this.authService.login(email, password);

      return {
        success: true,
        message: 'Login successful',
        token: result.token,
        user: result.user
      };
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return {
          success: false,
          message: 'Validation error',
          errors: error.errors
        };
      }

      return {
        success: false,
        message: error.message || 'Login failed'
      };
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(user: any) {
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    };
  }
}
