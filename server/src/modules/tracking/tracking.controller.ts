import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';

export class TrackingController {
  /**
   * Public Tracking by Order Number (e.g. ORD-2026-0001)
   */
  public static async trackByOrderNumber(req: Request, res: Response) {
    const { orderNumber } = req.params;

    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: {
        pickupZone: true,
        dropZone: true,
        assignedAgent: {
          include: {
            user: { select: { name: true, phone: true } },
            zone: true,
          },
        },
        trackingHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!order) {
      return sendError(res, `No delivery shipment found for tracking reference '${orderNumber}'`, 404);
    }

    // Mask sensitive details for public view
    const publicTrackingData = {
      orderNumber: order.orderNumber,
      status: order.status,
      orderType: order.orderType,
      paymentType: order.paymentType,
      totalCharge: order.totalCharge,
      billableWeightKg: order.billableWeightKg,
      pickupCity: order.pickupZone?.name || 'Pickup Hub',
      dropCity: order.dropZone?.name || 'Destination Hub',
      failureReason: order.failureReason,
      failureCount: order.failureCount,
      scheduledDate: order.scheduledDate,
      assignedAgent: order.assignedAgent
        ? {
            name: order.assignedAgent.user.name,
            vehicleNumber: order.assignedAgent.vehicleNumber,
            zone: order.assignedAgent.zone.name,
          }
        : null,
      timeline: order.trackingHistory.map((item) => ({
        id: item.id,
        status: item.status,
        note: item.note,
        location: item.location,
        timestamp: item.createdAt,
        actorRole: item.actorRole,
        actorName: item.actorName,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    return sendSuccess(res, publicTrackingData);
  }

  /**
   * Get Tracking History by Order ID
   */
  public static async getOrderTrackingHistory(req: Request, res: Response) {
    const { orderId } = req.params;

    const history = await prisma.trackingHistory.findMany({
      where: { orderId },
      orderBy: { createdAt: 'asc' },
      include: {
        actor: { select: { id: true, name: true, role: true } },
      },
    });

    return sendSuccess(res, history);
  }
}
