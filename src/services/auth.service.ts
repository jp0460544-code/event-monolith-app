import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { JWTUtils } from '../utils/jwt.utils.js';

export class AuthService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Register a new user
   * @param email - User's email
   * @param password - User's password
   * @param role - User's role (defaults to ATTENDEE)
   * @returns User object without password
   */
  async register(email: string, password: string, role: UserRole = UserRole.ATTENDEE) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return user;
  }

  /**
   * Login user and return JWT token
   * @param email - User's email
   * @param password - User's password
   * @returns JWT token and user info
   */
  async login(email: string, password: string) {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = JWTUtils.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }

  /**
   * Get user by ID
   * @param userId - User's ID
   * @returns User object without password
   */
  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return user;
  }

  /**
   * Verify JWT token and get user
   * @param token - JWT token
   * @returns User object or null if invalid
   */
  async verifyTokenAndGetUser(token: string) {
    const payload = JWTUtils.verifyToken(token);
    if (!payload) {
      return null;
    }

    return await this.getUserById(payload.userId);
  }
}
