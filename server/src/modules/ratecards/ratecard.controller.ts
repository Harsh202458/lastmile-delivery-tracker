import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';

const rateCardSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  zoneType: z.enum(['INTRA', 'INTER']),
  orderType: z.enum(['B2B', 'B2C']),
  baseRate: z.number().nonnegative('Base rate must be non-negative'),
  baseWeightLimit: z.number().positive('Base weight limit must be greater than 0').default(0.5),
  perKgRate: z.number().nonnegative('Per-kg rate must be non-negative'),
  codSurchargePct: z.number().nonnegative('COD surcharge percentage must be non-negative').default(0.0),
  minCodFee: z.number().nonnegative('Minimum COD fee must be non-negative').default(0.0),
  fromZoneId: z.string().nullable().optional(),
  toZoneId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export class RateCardController {
  // List Rate Cards
  public static async listRateCards(req: Request, res: Response) {
    const { zoneType, orderType, isActive } = req.query;
    const where: any = {};
    if (zoneType) where.zoneType = String(zoneType);
    if (orderType) where.orderType = String(orderType);
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const rateCards = await prisma.rateCard.findMany({
      where,
      include: {
        fromZone: true,
        toZone: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, rateCards);
  }

  public static async getRateCardById(req: Request, res: Response) {
    const { id } = req.params;
    const rateCard = await prisma.rateCard.findUnique({
      where: { id },
      include: { fromZone: true, toZone: true },
    });
    if (!rateCard) return sendError(res, 'Rate card not found', 404);
    return sendSuccess(res, rateCard);
  }

  // Admin: Create Rate Card
  public static async createRateCard(req: Request, res: Response) {
    const validated = rateCardSchema.parse(req.body);

    const rateCard = await prisma.rateCard.create({
      data: {
        name: validated.name.trim(),
        zoneType: validated.zoneType,
        orderType: validated.orderType,
        baseRate: validated.baseRate,
        baseWeightLimit: validated.baseWeightLimit,
        perKgRate: validated.perKgRate,
        codSurchargePct: validated.codSurchargePct,
        minCodFee: validated.minCodFee,
        fromZoneId: validated.fromZoneId || null,
        toZoneId: validated.toZoneId || null,
        isActive: validated.isActive ?? true,
      },
      include: { fromZone: true, toZone: true },
    });

    return sendSuccess(res, rateCard, 'Rate card created successfully', 201);
  }

  // Admin: Update Rate Card
  public static async updateRateCard(req: Request, res: Response) {
    const { id } = req.params;
    const validated = rateCardSchema.partial().parse(req.body);

    const rateCard = await prisma.rateCard.update({
      where: { id },
      data: {
        ...(validated.name && { name: validated.name.trim() }),
        ...(validated.zoneType && { zoneType: validated.zoneType }),
        ...(validated.orderType && { orderType: validated.orderType }),
        ...(validated.baseRate !== undefined && { baseRate: validated.baseRate }),
        ...(validated.baseWeightLimit !== undefined && { baseWeightLimit: validated.baseWeightLimit }),
        ...(validated.perKgRate !== undefined && { perKgRate: validated.perKgRate }),
        ...(validated.codSurchargePct !== undefined && { codSurchargePct: validated.codSurchargePct }),
        ...(validated.minCodFee !== undefined && { minCodFee: validated.minCodFee }),
        ...(validated.fromZoneId !== undefined && { fromZoneId: validated.fromZoneId }),
        ...(validated.toZoneId !== undefined && { toZoneId: validated.toZoneId }),
        ...(validated.isActive !== undefined && { isActive: validated.isActive }),
      },
      include: { fromZone: true, toZone: true },
    });

    return sendSuccess(res, rateCard, 'Rate card updated successfully');
  }

  // Admin: Delete Rate Card
  public static async deleteRateCard(req: Request, res: Response) {
    const { id } = req.params;
    await prisma.rateCard.delete({ where: { id } });
    return sendSuccess(res, null, 'Rate card deleted successfully');
  }
}
