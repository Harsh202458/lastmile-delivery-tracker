import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';
import { PricingService } from '../pricing/pricing.service';
import { AssignmentService } from '../agents/assignment.service';
import { NotificationService } from '../notifications/notification.service';

const calculatePriceSchema = z.object({
  pickupPinCode: z.string().min(3, 'Pickup pin code is required'),
  dropPinCode: z.string().min(3, 'Drop pin code is required'),
  lengthCm: z.number().positive('Length must be greater than 0'),
  breadthCm: z.number().positive('Breadth must be greater than 0'),
  heightCm: z.number().positive('Height must be greater than 0'),
  actualWeightKg: z.number().positive('Actual weight must be greater than 0'),
  orderType: z.enum(['B2B', 'B2C']),
  paymentType: z.enum(['PREPAID', 'COD']),
});

const createOrderSchema = calculatePriceSchema.extend({
  pickupAddress: z.string().min(5, 'Detailed pickup address is required'),
  dropAddress: z.string().min(5, 'Detailed drop address is required'),
  notes: z.string().optional(),
  customerId: z.string().uuid().optional(), // For Admin creating on behalf of customer
});

const updateStatusSchema = z.object({
  status: z.enum([
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'FAILED',
  ]),
  failureReason: z.string().optional(),
  location: z.string().optional(),
  note: z.string().optional(),
});

const overrideStatusSchema = z.object({
  status: z.enum([
    'CREATED',
    'ASSIGNED',
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'FAILED',
    'RESCHEDULED',
  ]),
  reason: z.string().min(3, 'Reason is mandatory for admin status override'),
  assignedAgentId: z.string().uuid().nullable().optional(),
});

export class OrderController {
  /**
   * Price Preview Calculation endpoint (No DB persistence)
   */
  public static async calculatePrice(req: Request, res: Response) {
    const validated = calculatePriceSchema.parse(req.body);
    const result = await PricingService.calculatePrice(validated);
    return sendSuccess(res, result, 'Price calculation successful');
  }

  /**
   * Create & Confirm Order
   */
  public static async createOrder(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const validated = createOrderSchema.parse(req.body);

    // Determine customer ID (Admin can specify customerId, otherwise logged-in user)
    let customerId = req.user.id;
    if (req.user.role === 'ADMIN' && validated.customerId) {
      customerId = validated.customerId;
    }

    // Verify Customer exists
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      return sendError(res, 'Customer not found', 404);
    }

    // 1. Re-calculate price using Pricing Engine
    const calculation = await PricingService.calculatePrice({
      pickupPinCode: validated.pickupPinCode,
      dropPinCode: validated.dropPinCode,
      lengthCm: validated.lengthCm,
      breadthCm: validated.breadthCm,
      heightCm: validated.heightCm,
      actualWeightKg: validated.actualWeightKg,
      orderType: validated.orderType,
      paymentType: validated.paymentType,
    });

    // 2. Generate unique order number
    const count = await prisma.order.count();
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1001).padStart(5, '0')}`;

    // 3. Persist Order in DB
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          createdById: req.user!.id,
          pickupAddress: validated.pickupAddress.trim(),
          pickupPinCode: validated.pickupPinCode.trim(),
          pickupZoneId: calculation.pickupZone.id,
          dropAddress: validated.dropAddress.trim(),
          dropPinCode: validated.dropPinCode.trim(),
          dropZoneId: calculation.dropZone.id,
          lengthCm: validated.lengthCm,
          breadthCm: validated.breadthCm,
          heightCm: validated.heightCm,
          actualWeightKg: calculation.actualWeightKg,
          volumetricWeightKg: calculation.volumetricWeightKg,
          billableWeightKg: calculation.billableWeightKg,
          orderType: validated.orderType,
          paymentType: validated.paymentType,
          rateCardId: calculation.rateCard.id,
          baseCharge: calculation.baseCharge,
          weightCharge: calculation.weightCharge,
          codSurcharge: calculation.codSurcharge,
          totalCharge: calculation.totalCharge,
          status: 'CREATED',
          notes: validated.notes?.trim(),
        },
        include: {
          pickupZone: true,
          dropZone: true,
          customer: { select: { id: true, name: true, email: true, phone: true } },
          rateCard: true,
        },
      });

      // 4. Create Initial Immutable Tracking Record
      await tx.trackingHistory.create({
        data: {
          orderId: newOrder.id,
          status: 'CREATED',
          actorId: req.user!.id,
          actorName: req.user!.name,
          actorRole: req.user!.role,
          note: `Order placed by ${req.user!.name}. Billable Weight: ${calculation.billableWeightKg} kg, Total: ₹${calculation.totalCharge}`,
          location: `${calculation.pickupZone.name} (${validated.pickupPinCode})`,
        },
      });

      return newOrder;
    });

    // 5. Send Order Placed Notification
    await NotificationService.sendNotification({
      userId: customer.id,
      orderId: order.id,
      orderNumber: order.orderNumber,
      recipientEmail: customer.email,
      recipientPhone: customer.phone || undefined,
      eventType: 'ORDER_CREATED',
      metadata: {
        totalCharge: order.totalCharge,
        pickupAddress: order.pickupAddress,
        dropAddress: order.dropAddress,
      },
    });

    // 6. Trigger Auto-Assignment to Nearest Delivery Partner
    try {
      await AssignmentService.autoAssignOrder(order.id, req.user.id, req.user.role);
    } catch (err: any) {
      console.warn('⚠️ Auto-assignment deferred:', err.message);
    }

    // Refetch order with assigned agent
    const updatedOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        pickupZone: true,
        dropZone: true,
        assignedAgent: { include: { user: { select: { name: true, phone: true } }, zone: true } },
        trackingHistory: { orderBy: { createdAt: 'asc' } },
        rateCard: true,
      },
    });

    return sendSuccess(res, updatedOrder, 'Order created successfully!', 201);
  }

  /**
   * List Orders (Filtered per user role)
   */
  public static async listOrders(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const { status, zoneId, agentId, search, orderType, paymentType } = req.query;
    const where: any = {};

    // Customer can only view their own orders
    if (req.user.role === 'CUSTOMER') {
      where.customerId = req.user.id;
    } else if (req.user.role === 'AGENT') {
      const agentProfile = await prisma.deliveryAgent.findUnique({
        where: { userId: req.user.id },
      });
      if (agentProfile) {
        where.assignedAgentId = agentProfile.id;
      }
    }

    // Filters (Admin or allowed query params)
    if (status) where.status = String(status);
    if (zoneId) {
      where.OR = [
        { pickupZoneId: String(zoneId) },
        { dropZoneId: String(zoneId) },
      ];
    }
    if (agentId) where.assignedAgentId = String(agentId);
    if (orderType) where.orderType = String(orderType);
    if (paymentType) where.paymentType = String(paymentType);

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { orderNumber: { contains: q } },
        { pickupAddress: { contains: q } },
        { dropAddress: { contains: q } },
        { pickupPinCode: { contains: q } },
        { dropPinCode: { contains: q } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        pickupZone: true,
        dropZone: true,
        assignedAgent: { include: { user: { select: { name: true, phone: true } }, zone: true } },
        trackingHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, orders);
  }

  /**
   * Get Single Order by ID
   */
  public static async getOrderById(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        createdBy: { select: { id: true, name: true, role: true } },
        pickupZone: true,
        dropZone: true,
        rateCard: true,
        assignedAgent: {
          include: {
            user: { select: { id: true, name: true, phone: true, email: true } },
            zone: true,
          },
        },
        trackingHistory: {
          include: { actor: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: 'asc' },
        },
        rescheduleRequests: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!order) return sendError(res, 'Order not found', 404);

    // Ensure customer can only view own order
    if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
      return sendError(res, 'Access denied to this order', 403);
    }

    return sendSuccess(res, order);
  }

  /**
   * Agent Updates Order Status (with state transition validation)
   */
  public static async updateOrderStatus(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const { id } = req.params;
    const validated = updateStatusSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedAgent: { include: { user: true } },
      },
    });

    if (!order) return sendError(res, 'Order not found', 404);

    // If agent, verify assignment
    if (req.user.role === 'AGENT') {
      const agentProfile = await prisma.deliveryAgent.findUnique({
        where: { userId: req.user.id },
      });
      if (!agentProfile || order.assignedAgentId !== agentProfile.id) {
        return sendError(res, 'You are not the assigned agent for this order', 403);
      }
    }

    // Valid forward transitions
    const validTransitions: Record<string, string[]> = {
      ASSIGNED: ['PICKED_UP', 'FAILED'],
      PICKED_UP: ['IN_TRANSIT', 'FAILED'],
      IN_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED'],
      OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],
      RESCHEDULED: ['ASSIGNED', 'PICKED_UP', 'FAILED'],
      FAILED: [],
      DELIVERED: [],
    };

    const allowedNext = validTransitions[order.status] || [];
    if (req.user.role !== 'ADMIN' && !allowedNext.includes(validated.status)) {
      return sendError(
        res,
        `Cannot transition order from status '${order.status}' to '${validated.status}'. Allowed next states: [${allowedNext.join(', ')}]`,
        400
      );
    }

    if (validated.status === 'FAILED' && !validated.failureReason) {
      return sendError(res, 'A clear failure reason is required when marking a delivery as Failed', 400);
    }

    // Execute state update
    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update order
      const ord = await tx.order.update({
        where: { id: order.id },
        data: {
          status: validated.status,
          ...(validated.status === 'FAILED' && {
            failureReason: validated.failureReason,
            failureCount: { increment: 1 },
          }),
        },
      });

      // 2. If status is DELIVERED or FAILED, free up the agent
      if (
        (validated.status === 'DELIVERED' || validated.status === 'FAILED') &&
        order.assignedAgentId
      ) {
        await tx.deliveryAgent.update({
          where: { id: order.assignedAgentId },
          data: { availability: 'AVAILABLE' },
        });
      }

      // 3. Add Immutable Tracking History
      let defaultNote = `Status updated to ${validated.status}`;
      if (validated.status === 'FAILED') {
        defaultNote = `Delivery attempt failed: ${validated.failureReason}`;
      } else if (validated.status === 'DELIVERED') {
        defaultNote = 'Package successfully delivered and signed by recipient.';
      } else if (validated.status === 'PICKED_UP') {
        defaultNote = 'Package picked up from sender location.';
      } else if (validated.status === 'IN_TRANSIT') {
        defaultNote = 'Package in transit between distribution hubs.';
      } else if (validated.status === 'OUT_FOR_DELIVERY') {
        defaultNote = 'Delivery partner is out for delivery to destination.';
      }

      await tx.trackingHistory.create({
        data: {
          orderId: order.id,
          status: validated.status,
          actorId: req.user!.id,
          actorName: req.user!.name,
          actorRole: req.user!.role,
          note: validated.note || defaultNote,
          location: validated.location || 'Local Hub',
        },
      });

      return ord;
    });

    // 4. Dispatch Email / SMS Notification
    const eventMap: Record<string, any> = {
      PICKED_UP: 'ORDER_PICKED_UP',
      IN_TRANSIT: 'ORDER_IN_TRANSIT',
      OUT_FOR_DELIVERY: 'ORDER_OUT_FOR_DELIVERY',
      DELIVERED: 'ORDER_DELIVERED',
      FAILED: 'ORDER_FAILED',
    };

    if (eventMap[validated.status]) {
      await NotificationService.sendNotification({
        userId: order.customerId,
        orderId: order.id,
        orderNumber: order.orderNumber,
        recipientEmail: order.customer.email,
        recipientPhone: order.customer.phone || undefined,
        eventType: eventMap[validated.status],
        metadata: {
          failureReason: validated.failureReason,
          totalCharge: order.totalCharge,
          agentName: order.assignedAgent?.user.name,
        },
      });
    }

    return sendSuccess(res, updated, `Order status updated to ${validated.status}`);
  }

  /**
   * Admin Status Override (Audit-logged)
   */
  public static async adminOverrideStatus(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'Only System Admins can perform status overrides', 403);
    }

    const { id } = req.params;
    const validated = overrideStatusSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id },
      include: { customer: true },
    });

    if (!order) return sendError(res, 'Order not found', 404);

    const updated = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.update({
        where: { id: order.id },
        data: {
          status: validated.status,
          ...(validated.assignedAgentId !== undefined && {
            assignedAgentId: validated.assignedAgentId,
          }),
        },
      });

      // Immutable audit log
      await tx.trackingHistory.create({
        data: {
          orderId: order.id,
          status: validated.status,
          actorId: req.user!.id,
          actorName: req.user!.name,
          actorRole: 'ADMIN',
          note: `[ADMIN OVERRIDE by ${req.user!.name}]: ${validated.reason}`,
          location: 'Admin Command Console',
        },
      });

      return ord;
    });

    // Notify Customer
    await NotificationService.sendNotification({
      userId: order.customerId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      recipientEmail: order.customer.email,
      recipientPhone: order.customer.phone || undefined,
      eventType: 'ADMIN_ALERT',
      customSubject: `[${order.orderNumber}] Status Updated by Operations Team`,
      customMessage: `Your order status has been updated to ${validated.status}. Note: ${validated.reason}`,
    });

    return sendSuccess(res, updated, `Order status overridden to ${validated.status}`);
  }

  /**
   * Admin Assign Agent (Manual or Trigger Auto-Assign)
   */
  public static async assignAgent(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'Admin privileges required', 403);
    }

    const { id } = req.params;
    const { agentId, autoAssign } = req.body;

    if (autoAssign) {
      const result = await AssignmentService.autoAssignOrder(id, req.user.id, 'ADMIN');
      return sendSuccess(res, result, result.message);
    }

    if (!agentId) {
      return sendError(res, 'agentId is required for manual assignment', 400);
    }

    const result = await AssignmentService.manualAssignOrder(
      id,
      agentId,
      req.user.id,
      req.user.name
    );
    return sendSuccess(res, result, result.message);
  }
}
