import { prisma } from '../../config/db';
import { NotificationService } from '../notifications/notification.service';

export interface AssignAgentResult {
  success: boolean;
  assignedAgent?: {
    id: string;
    name: string;
    vehicleNumber: string | null;
    zoneName: string;
  };
  message: string;
}

export class AssignmentService {
  /**
   * Calculates Haversine distance in kilometers between two geo coordinates
   */
  public static calculateHaversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Auto-assigns an order to the nearest available delivery agent
   */
  public static async autoAssignOrder(
    orderId: string,
    actorId?: string,
    actorRole: string = 'SYSTEM'
  ): Promise<AssignAgentResult> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        pickupZone: true,
      },
    });

    if (!order) {
      throw new Error(`Order with ID ${orderId} not found.`);
    }

    if (order.status === 'DELIVERED') {
      return {
        success: false,
        message: 'Cannot assign agent to an already delivered order.',
      };
    }

    // 1. Find all currently AVAILABLE agents
    const availableAgents = await prisma.deliveryAgent.findMany({
      where: { availability: 'AVAILABLE' },
      include: {
        user: true,
        zone: true,
      },
    });

    if (availableAgents.length === 0) {
      console.log(`⚠️ No available agents found for Order ${order.orderNumber}.`);
      return {
        success: false,
        message: 'No delivery agents currently available in the fleet. Order queued in CREATED state.',
      };
    }

    // 2. Score and sort available agents:
    // Highest priority: Agents belonging to the pickup zone
    // Secondary tie-breaker: Geo distance or vehicle capacity
    const scoredAgents = availableAgents.map((agent) => {
      const isSameZone = order.pickupZoneId && agent.zoneId === order.pickupZoneId;
      let distanceKm = 9999;

      // If agent has GPS coordinates, calculate distance (dummy pickup centroid if not provided)
      if (agent.currentLat && agent.currentLng) {
        // default center of Delhi for demo geo
        const pickupLat = 28.6139;
        const pickupLng = 77.2090;
        distanceKm = this.calculateHaversineDistance(
          agent.currentLat,
          agent.currentLng,
          pickupLat,
          pickupLng
        );
      }

      // Priority score: Same zone gets 10000 bonus points
      const score = (isSameZone ? 10000 : 0) - distanceKm;

      return {
        agent,
        isSameZone,
        distanceKm: Math.round(distanceKm * 10) / 10,
        score,
      };
    });

    // Sort descending by score
    scoredAgents.sort((a, b) => b.score - a.score);

    const selected = scoredAgents[0].agent;

    // 3. Perform Assignment in Transaction
    await prisma.$transaction(async (tx) => {
      // Mark agent as BUSY
      await tx.deliveryAgent.update({
        where: { id: selected.id },
        data: { availability: 'BUSY' },
      });

      // Update Order
      await tx.order.update({
        where: { id: order.id },
        data: {
          assignedAgentId: selected.id,
          status: 'ASSIGNED',
        },
      });

      // Insert Immutable Tracking History
      await tx.trackingHistory.create({
        data: {
          orderId: order.id,
          status: 'ASSIGNED',
          actorId: actorId || null,
          actorName: actorRole === 'SYSTEM' ? 'System Auto-Assigner' : 'Admin Dispatcher',
          actorRole: actorRole,
          note: `Assigned to delivery agent ${selected.user.name} (${selected.zone.name} - ${selected.vehicleNumber || 'Vehicle'}).`,
          location: selected.zone.name,
        },
      });
    });

    // 4. Send Notifications
    await NotificationService.sendNotification({
      userId: order.customerId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      recipientEmail: order.customer.email,
      recipientPhone: order.customer.phone || undefined,
      eventType: 'ORDER_ASSIGNED',
      metadata: {
        agentName: selected.user.name,
        vehicleNumber: selected.vehicleNumber,
        totalCharge: order.totalCharge,
      },
    });

    return {
      success: true,
      assignedAgent: {
        id: selected.id,
        name: selected.user.name,
        vehicleNumber: selected.vehicleNumber,
        zoneName: selected.zone.name,
      },
      message: `Order successfully assigned to ${selected.user.name} (${selected.zone.name}).`,
    };
  }

  /**
   * Manual Agent Assignment by Admin
   */
  public static async manualAssignOrder(
    orderId: string,
    agentId: string,
    adminId: string,
    adminName: string
  ): Promise<AssignAgentResult> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true },
    });

    if (!order) {
      throw new Error(`Order ${orderId} not found.`);
    }

    const agent = await prisma.deliveryAgent.findUnique({
      where: { id: agentId },
      include: { user: true, zone: true },
    });

    if (!agent) {
      throw new Error(`Delivery Agent ${agentId} not found.`);
    }

    // Release previously assigned agent if any
    if (order.assignedAgentId && order.assignedAgentId !== agentId) {
      await prisma.deliveryAgent.update({
        where: { id: order.assignedAgentId },
        data: { availability: 'AVAILABLE' },
      });
    }

    await prisma.$transaction(async (tx) => {
      // Mark agent as BUSY
      await tx.deliveryAgent.update({
        where: { id: agent.id },
        data: { availability: 'BUSY' },
      });

      // Update Order
      await tx.order.update({
        where: { id: order.id },
        data: {
          assignedAgentId: agent.id,
          status: 'ASSIGNED',
        },
      });

      // Insert Immutable Tracking History
      await tx.trackingHistory.create({
        data: {
          orderId: order.id,
          status: 'ASSIGNED',
          actorId: adminId,
          actorName: adminName,
          actorRole: 'ADMIN',
          note: `Admin ${adminName} manually assigned order to agent ${agent.user.name}.`,
          location: agent.zone.name,
        },
      });
    });

    // Notify Customer
    await NotificationService.sendNotification({
      userId: order.customerId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      recipientEmail: order.customer.email,
      recipientPhone: order.customer.phone || undefined,
      eventType: 'ORDER_ASSIGNED',
      metadata: {
        agentName: agent.user.name,
        vehicleNumber: agent.vehicleNumber,
        totalCharge: order.totalCharge,
      },
    });

    return {
      success: true,
      assignedAgent: {
        id: agent.id,
        name: agent.user.name,
        vehicleNumber: agent.vehicleNumber,
        zoneName: agent.zone.name,
      },
      message: `Order successfully assigned to ${agent.user.name}.`,
    };
  }
}
