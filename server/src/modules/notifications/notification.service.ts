import nodemailer from 'nodemailer';
import { prisma } from '../../config/db';

export interface SendNotificationPayload {
  userId?: string;
  orderId?: string;
  orderNumber?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  eventType:
    | 'ORDER_CREATED'
    | 'ORDER_ASSIGNED'
    | 'ORDER_PICKED_UP'
    | 'ORDER_IN_TRANSIT'
    | 'ORDER_OUT_FOR_DELIVERY'
    | 'ORDER_DELIVERED'
    | 'ORDER_FAILED'
    | 'ORDER_RESCHEDULED'
    | 'ADMIN_ALERT';
  customSubject?: string;
  customMessage?: string;
  metadata?: Record<string, any>;
}

export class NotificationService {
  private static transporter: nodemailer.Transporter | null = null;

  private static getTransporter() {
    if (!this.transporter) {
      if (process.env.SMTP_PASS) {
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.sendgrid.net',
          port: Number(process.env.SMTP_PORT) || 587,
          auth: {
            user: process.env.SMTP_USER || 'apikey',
            pass: process.env.SMTP_PASS,
          },
        });
      }
    }
    return this.transporter;
  }

  public static async sendNotification(payload: SendNotificationPayload) {
    const {
      userId,
      orderId,
      orderNumber,
      recipientEmail,
      recipientPhone,
      eventType,
      customSubject,
      customMessage,
      metadata = {},
    } = payload;

    const subject = customSubject || this.getDefaultSubject(eventType, orderNumber);
    const body = customMessage || this.getDefaultMessage(eventType, orderNumber, metadata);

    console.log(`\n📬 [NOTIFICATION EVENT: ${eventType}]`);
    console.log(`  To: ${recipientEmail || recipientPhone || 'System Admin'}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  Message: ${body}`);

    // 1. Dispatch Email
    if (recipientEmail) {
      let emailStatus = 'SENT';
      let emailError: string | null = null;

      try {
        const transporter = this.getTransporter();
        if (transporter) {
          await transporter.sendMail({
            from: process.env.EMAIL_FROM || 'notifications@lastmiletracker.com',
            to: recipientEmail,
            subject,
            text: body,
            html: this.formatHtmlEmail(subject, body, orderNumber, metadata),
          });
        }
      } catch (err: any) {
        console.warn('  ⚠️ SMTP transport warning (logged to DB):', err.message);
        emailStatus = 'FAILED';
        emailError = err.message;
      }

      // Persist in DB
      await prisma.notification.create({
        data: {
          userId: userId || null,
          orderId: orderId || null,
          channel: 'EMAIL',
          recipient: recipientEmail,
          subject,
          body,
          status: emailStatus,
          errorMessage: emailError,
        },
      });
    }

    // 2. Dispatch SMS
    if (recipientPhone) {
      // Record SMS delivery simulation in DB
      await prisma.notification.create({
        data: {
          userId: userId || null,
          orderId: orderId || null,
          channel: 'SMS',
          recipient: recipientPhone,
          subject: 'SMS Alert',
          body: `[LastMile Tracker] ${body.substring(0, 140)}`,
          status: 'SENT',
        },
      });
    }
  }

  private static getDefaultSubject(eventType: string, orderNumber?: string): string {
    const prefix = orderNumber ? `[${orderNumber}] ` : '';
    switch (eventType) {
      case 'ORDER_CREATED':
        return `${prefix}Order Placed Successfully`;
      case 'ORDER_ASSIGNED':
        return `${prefix}Delivery Agent Assigned`;
      case 'ORDER_PICKED_UP':
        return `${prefix}Package Picked Up`;
      case 'ORDER_IN_TRANSIT':
        return `${prefix}Package In Transit`;
      case 'ORDER_OUT_FOR_DELIVERY':
        return `${prefix}Package Out for Delivery`;
      case 'ORDER_DELIVERED':
        return `${prefix}Package Delivered Successfully 🎉`;
      case 'ORDER_FAILED':
        return `⚠️ ${prefix}Delivery Attempt Failed - Reschedule Required`;
      case 'ORDER_RESCHEDULED':
        return `${prefix}Delivery Rescheduled Confirmation`;
      case 'ADMIN_ALERT':
        return `🚨 System Alert: ${prefix}`;
      default:
        return `${prefix}Status Update`;
    }
  }

  private static getDefaultMessage(
    eventType: string,
    orderNumber?: string,
    metadata: Record<string, any> = {}
  ): string {
    const num = orderNumber || 'your order';
    switch (eventType) {
      case 'ORDER_CREATED':
        return `Your delivery order ${num} has been confirmed. Total charge: ₹${metadata.totalCharge || '0.00'}. Our dispatch team is assigning a delivery partner.`;
      case 'ORDER_ASSIGNED':
        return `Delivery partner ${metadata.agentName || 'assigned agent'} (${metadata.vehicleNumber || 'Vehicle'}) has been assigned to your order ${num}.`;
      case 'ORDER_PICKED_UP':
        return `Your package ${num} has been picked up from ${metadata.pickupAddress || 'the sender'} and is being processed for dispatch.`;
      case 'ORDER_IN_TRANSIT':
        return `Package ${num} is on the move across transit hubs towards your delivery zone.`;
      case 'ORDER_OUT_FOR_DELIVERY':
        return `Your package ${num} is out for delivery! Please keep payment of ₹${metadata.totalCharge || '0.00'} ready if this is a COD order.`;
      case 'ORDER_DELIVERED':
        return `Your package ${num} was successfully delivered. Thank you for choosing Last-Mile Delivery Tracker!`;
      case 'ORDER_FAILED':
        return `Delivery attempt for ${num} could not be completed. Reason: "${metadata.failureReason || 'Customer unreachable'}". Please visit your dashboard to select a preferred reschedule date.`;
      case 'ORDER_RESCHEDULED':
        return `Your order ${num} has been rescheduled to ${metadata.preferredDate || 'the requested date'}. We will assign a delivery partner for the new slot.`;
      default:
        return `Status updated for order ${num}.`;
    }
  }

  private static formatHtmlEmail(
    subject: string,
    body: string,
    orderNumber?: string,
    metadata: Record<string, any> = {}
  ): string {
    return `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #6366f1;">
          <h2 style="color: #4f46e5; margin: 0;">🚀 Last-Mile Delivery Tracker</h2>
          <p style="color: #64748b; margin: 4px 0 0 0; font-size: 14px;">Real-Time Logistics & Tracking Platform</p>
        </div>
        <div style="padding: 24px 0;">
          <h3 style="color: #1e293b; margin-top: 0;">${subject}</h3>
          <p style="color: #334155; line-height: 1.6; font-size: 15px;">${body}</p>
          ${
            orderNumber
              ? `
          <div style="background: #f8fafc; padding: 16px; border-radius: 8px; margin: 20px 0; border: 1px solid #cbd5e1;">
            <p style="margin: 4px 0; font-size: 14px; color: #475569;"><strong>Order Reference:</strong> ${orderNumber}</p>
            ${metadata.totalCharge ? `<p style="margin: 4px 0; font-size: 14px; color: #475569;"><strong>Billable Amount:</strong> ₹${metadata.totalCharge}</p>` : ''}
            ${metadata.agentName ? `<p style="margin: 4px 0; font-size: 14px; color: #475569;"><strong>Assigned Agent:</strong> ${metadata.agentName}</p>` : ''}
          </div>
          `
              : ''
          }
        </div>
        <div style="text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px; color: #94a3b8; font-size: 12px;">
          This is an automated notification from Last-Mile Delivery Tracker.
        </div>
      </div>
    `;
  }
}
