import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-for-lastmile-tracker-placement';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export class AuthController {
  public static async register(req: Request, res: Response) {
    const validated = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase().trim() },
    });

    if (existing) {
      return sendError(res, 'An account with this email already exists', 400);
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    const user = await prisma.user.create({
      data: {
        name: validated.name.trim(),
        email: validated.email.toLowerCase().trim(),
        passwordHash,
        phone: validated.phone?.trim(),
        role: 'CUSTOMER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: (JWT_EXPIRES_IN as any) }
    );

    return sendSuccess(
      res,
      { user, token },
      'Registration successful! Welcome to Last-Mile Delivery Tracker.',
      201
    );
  }

  public static async login(req: Request, res: Response) {
    const validated = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase().trim() },
      include: {
        deliveryAgent: {
          include: { zone: true },
        },
      },
    });

    if (!user || !user.isActive) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: (JWT_EXPIRES_IN as any) }
    );

    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      deliveryAgent: user.deliveryAgent
        ? {
            id: user.deliveryAgent.id,
            zoneId: user.deliveryAgent.zoneId,
            zoneName: user.deliveryAgent.zone.name,
            vehicleType: user.deliveryAgent.vehicleType,
            vehicleNumber: user.deliveryAgent.vehicleNumber,
            availability: user.deliveryAgent.availability,
          }
        : null,
    };

    return sendSuccess(res, { user: userProfile, token }, 'Login successful');
  }

  public static async getProfile(req: Request, res: Response) {
    if (!req.user) {
      return sendError(res, 'Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        deliveryAgent: {
          include: { zone: true },
        },
      },
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      deliveryAgent: user.deliveryAgent
        ? {
            id: user.deliveryAgent.id,
            zoneId: user.deliveryAgent.zoneId,
            zoneName: user.deliveryAgent.zone.name,
            vehicleType: user.deliveryAgent.vehicleType,
            vehicleNumber: user.deliveryAgent.vehicleNumber,
            availability: user.deliveryAgent.availability,
          }
        : null,
    };

    return sendSuccess(res, { user: userProfile });
  }

  public static async logout(req: Request, res: Response) {
    return sendSuccess(res, null, 'Logged out successfully');
  }
}
