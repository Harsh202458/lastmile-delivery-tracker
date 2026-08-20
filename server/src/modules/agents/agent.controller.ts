import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';

const createAgentSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(5, 'Phone number is required'),
  zoneId: z.string().uuid('Valid Zone ID required'),
  vehicleType: z.string().optional().default('Motorcycle'),
  vehicleNumber: z.string().optional(),
  maxCapacityKg: z.number().positive().optional().default(50.0),
});

const updateAvailabilitySchema = z.object({
  availability: z.enum(['AVAILABLE', 'BUSY', 'OFFLINE']),
});

const updateLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

export class AgentController {
  // List agents (Admin or internal)
  public static async listAgents(req: Request, res: Response) {
    const { zoneId, availability } = req.query;
    const where: any = {};
    if (zoneId) where.zoneId = String(zoneId);
    if (availability) where.availability = String(availability);

    const agents = await prisma.deliveryAgent.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
        zone: true,
        _count: {
          select: {
            assignedOrders: {
              where: { status: { in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, agents);
  }

  // Admin: Create new agent
  public static async createAgent(req: Request, res: Response) {
    const validated = createAgentSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase().trim() },
    });
    if (existingUser) {
      return sendError(res, 'An account with this email already exists', 400);
    }

    const passwordHash = await bcrypt.hash(validated.password, 10);

    const agent = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: validated.name.trim(),
          email: validated.email.toLowerCase().trim(),
          passwordHash,
          phone: validated.phone.trim(),
          role: 'AGENT',
        },
      });

      const deliveryAgent = await tx.deliveryAgent.create({
        data: {
          userId: user.id,
          zoneId: validated.zoneId,
          vehicleType: validated.vehicleType,
          vehicleNumber: validated.vehicleNumber?.trim(),
          phone: validated.phone.trim(),
          maxCapacityKg: validated.maxCapacityKg,
          availability: 'AVAILABLE',
        },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          zone: true,
        },
      });

      return deliveryAgent;
    });

    return sendSuccess(res, agent, 'Delivery agent created successfully', 201);
  }

  // Update Agent Availability (Agent or Admin)
  public static async updateAvailability(req: Request, res: Response) {
    const { id } = req.params;
    const validated = updateAvailabilitySchema.parse(req.body);

    const agent = await prisma.deliveryAgent.update({
      where: { id },
      data: { availability: validated.availability },
      include: { user: { select: { name: true } }, zone: true },
    });

    return sendSuccess(
      res,
      agent,
      `Agent availability updated to ${validated.availability}`
    );
  }

  // Update GPS Location (Agent)
  public static async updateLocation(req: Request, res: Response) {
    const { id } = req.params;
    const validated = updateLocationSchema.parse(req.body);

    const agent = await prisma.deliveryAgent.update({
      where: { id },
      data: {
        currentLat: validated.lat,
        currentLng: validated.lng,
      },
    });

    return sendSuccess(res, agent, 'Agent location updated');
  }

  // Agent: Get My Assigned Active Orders
  public static async getMyOrders(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const agentRecord = await prisma.deliveryAgent.findUnique({
      where: { userId: req.user.id },
    });

    if (!agentRecord) {
      return sendError(res, 'Delivery Agent profile not found for this user', 404);
    }

    const orders = await prisma.order.findMany({
      where: { assignedAgentId: agentRecord.id },
      include: {
        customer: { select: { id: true, name: true, phone: true, email: true } },
        pickupZone: true,
        dropZone: true,
        trackingHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, orders);
  }
}
