import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';
import { AssignmentService } from '../agents/assignment.service';
import { NotificationService } from '../notifications/notification.service';

const requestRescheduleSchema = z.object({
  orderId: z.string().uuid('Valid Order ID required'),
  preferredDate: z.string().min(8, 'Preferred delivery date is required'),
  preferredTimeSlot: z.string().optional().default('Morning (9 AM - 1 PM)'),
  reason: z.string().optional(),
});

export class RescheduleController {
  /**
   * Customer submits a reschedule request for a FAILED order
   */
  public static async requestReschedule(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Unauthorized', 401);

    const validated = requestRescheduleSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
      include: { customer: true },
    });

    if (!order) return sendError(res, 'Order not found', 404);

    if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
      return sendError(res, 'You can only reschedule your own orders', 403);
    }

    if (order.status !== 'FAILED') {
      return sendError(
        res,
        `Only orders in 'FAILED' status can be rescheduled. Current status: ${order.status}`,
        400
      );
    }

    // Auto-approve & update order in transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Reschedule Request record
      const reqRecord = await tx.rescheduleRequest.create({
        data: {
          orderId: order.id,
          requestedById: req.user!.id,
          preferredDate: validated.preferredDate,
          preferredTimeSlot: validated.preferredTimeSlot,
          reason: validated.reason,
          status: 'APPROVED',
        },
      });

      // 2. Update Order status to RESCHEDULED
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'RESCHEDULED',
          scheduledDate: validated.preferredDate,
          preferredTimeSlot: validated.preferredTimeSlot,
          assignedAgentId: null, // Clear old agent for fresh assignment
        },
      });

      // 3. Add Immutable Tracking History
      await tx.trackingHistory.create({
        data: {
          orderId: order.id,
          status: 'RESCHEDULED',
          actorId: req.user!.id,
          actorName: req.user!.name,
          actorRole: req.user!.role,
          note: `Customer rescheduled delivery to ${validated.preferredDate} (${validated.preferredTimeSlot}). Reason: ${validated.reason || 'Customer request'}`,
          location: 'Customer Self-Service Portal',
        },
      });

      return { reqRecord, updatedOrder };
    });

    // 4. Send Confirmation Notification
    await NotificationService.sendNotification({
      userId: order.customerId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      recipientEmail: order.customer.email,
      recipientPhone: order.customer.phone || undefined,
      eventType: 'ORDER_RESCHEDULED',
      metadata: {
        preferredDate: validated.preferredDate,
        preferredTimeSlot: validated.preferredTimeSlot,
      },
    });

    // 5. Trigger Re-assignment to an available agent
    try {
      await AssignmentService.autoAssignOrder(order.id, req.user.id, 'SYSTEM');
    } catch (err: any) {
      console.warn('⚠️ Auto-reassignment deferred:', err.message);
    }

    return sendSuccess(
      res,
      result,
      `Order ${order.orderNumber} successfully rescheduled to ${validated.preferredDate}`
    );
  }

  /**
   * List all Reschedule Requests (Admin)
   */
  public static async listReschedules(req: Request, res: Response) {
    const reschedules = await prisma.rescheduleRequest.findMany({
      include: {
        order: {
          include: {
            customer: { select: { name: true, email: true, phone: true } },
            assignedAgent: { include: { user: true } },
          },
        },
        requestedBy: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, reschedules);
  }
}
