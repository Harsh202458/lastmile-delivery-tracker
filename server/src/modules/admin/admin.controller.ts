import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import { sendSuccess } from '../../utils/response';

export class AdminController {
  /**
   * System Dashboard Analytics
   */
  public static async getDashboardStats(req: Request, res: Response) {
    const totalOrders = await prisma.order.count();
    const ordersByStatus = await prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    const statusCounts: Record<string, number> = {
      CREATED: 0,
      ASSIGNED: 0,
      PICKED_UP: 0,
      IN_TRANSIT: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      FAILED: 0,
      RESCHEDULED: 0,
    };

    ordersByStatus.forEach((item) => {
      statusCounts[item.status] = item._count.id;
    });

    const totalRevenueResult = await prisma.order.aggregate({
      _sum: { totalCharge: true },
    });
    const totalRevenue = totalRevenueResult._sum.totalCharge || 0;

    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalAgents = await prisma.deliveryAgent.count();
    const availableAgents = await prisma.deliveryAgent.count({
      where: { availability: 'AVAILABLE' },
    });
    const busyAgents = await prisma.deliveryAgent.count({
      where: { availability: 'BUSY' },
    });
    const totalZones = await prisma.zone.count();
    const totalRateCards = await prisma.rateCard.count();

    const recentOrders = await prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, email: true } },
        pickupZone: true,
        dropZone: true,
        assignedAgent: { include: { user: { select: { name: true } } } },
      },
    });

    const recentTrackingEvents = await prisma.trackingHistory.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { orderNumber: true } },
      },
    });

    return sendSuccess(res, {
      totalOrders,
      statusCounts,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCustomers,
      agents: {
        total: totalAgents,
        available: availableAgents,
        busy: busyAgents,
      },
      totalZones,
      totalRateCards,
      recentOrders,
      recentTrackingEvents,
    });
  }

  /**
   * Audit Log of Notifications
   */
  public static async getNotificationLogs(req: Request, res: Response) {
    const { channel, status, orderId } = req.query;
    const where: any = {};
    if (channel) where.channel = String(channel);
    if (status) where.status = String(status);
    if (orderId) where.orderId = String(orderId);

    const logs = await prisma.notification.findMany({
      where,
      include: {
        order: { select: { orderNumber: true } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return sendSuccess(res, logs);
  }

  /**
   * List all Customers
   */
  public static async listCustomers(req: Request, res: Response) {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { ordersPlaced: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, customers);
  }
}
