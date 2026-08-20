import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { sendSuccess, sendError } from '../../utils/response';

const zoneSchema = z.object({
  name: z.string().min(2, 'Zone name is required'),
  code: z.string().min(2, 'Zone code is required'),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

const areaSchema = z.object({
  zoneId: z.string().uuid('Invalid zone ID'),
  pinCode: z.string().min(3, 'Valid Pin Code required'),
  areaName: z.string().min(2, 'Area name is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  isActive: z.boolean().optional(),
});

export class ZoneController {
  // Public / Customer / Admin: List all active zones
  public static async listZones(req: Request, res: Response) {
    const zones = await prisma.zone.findMany({
      include: {
        areas: { where: { isActive: true } },
        _count: { select: { areas: true, agents: true } },
      },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, zones);
  }

  public static async getZoneById(req: Request, res: Response) {
    const { id } = req.params;
    const zone = await prisma.zone.findUnique({
      where: { id },
      include: { areas: true, agents: { include: { user: true } } },
    });
    if (!zone) return sendError(res, 'Zone not found', 404);
    return sendSuccess(res, zone);
  }

  // Admin: Create Zone
  public static async createZone(req: Request, res: Response) {
    const validated = zoneSchema.parse(req.body);
    const existing = await prisma.zone.findFirst({
      where: {
        OR: [
          { name: validated.name.trim() },
          { code: validated.code.toUpperCase().trim() },
        ],
      },
    });
    if (existing) {
      return sendError(res, 'A zone with this name or code already exists', 400);
    }

    const zone = await prisma.zone.create({
      data: {
        name: validated.name.trim(),
        code: validated.code.toUpperCase().trim(),
        description: validated.description?.trim(),
        isActive: validated.isActive ?? true,
      },
    });
    return sendSuccess(res, zone, 'Zone created successfully', 201);
  }

  // Admin: Update Zone
  public static async updateZone(req: Request, res: Response) {
    const { id } = req.params;
    const validated = zoneSchema.partial().parse(req.body);

    const zone = await prisma.zone.update({
      where: { id },
      data: {
        ...(validated.name && { name: validated.name.trim() }),
        ...(validated.code && { code: validated.code.toUpperCase().trim() }),
        ...(validated.description !== undefined && { description: validated.description?.trim() }),
        ...(validated.isActive !== undefined && { isActive: validated.isActive }),
      },
    });
    return sendSuccess(res, zone, 'Zone updated successfully');
  }

  // Admin: Delete Zone
  public static async deleteZone(req: Request, res: Response) {
    const { id } = req.params;
    await prisma.zone.delete({ where: { id } });
    return sendSuccess(res, null, 'Zone deleted successfully');
  }

  // List all areas / pin codes
  public static async listAreas(req: Request, res: Response) {
    const { zoneId, pinCode } = req.query;
    const where: any = {};
    if (zoneId) where.zoneId = String(zoneId);
    if (pinCode) where.pinCode = { contains: String(pinCode) };

    const areas = await prisma.area.findMany({
      where,
      include: { zone: true },
      orderBy: { pinCode: 'asc' },
    });
    return sendSuccess(res, areas);
  }

  // Admin: Create Area / Pin code
  public static async createArea(req: Request, res: Response) {
    const validated = areaSchema.parse(req.body);
    const existing = await prisma.area.findFirst({
      where: { pinCode: validated.pinCode.trim() },
    });
    if (existing) {
      return sendError(res, `Pin Code ${validated.pinCode} is already mapped to an existing area`, 400);
    }

    const area = await prisma.area.create({
      data: {
        zoneId: validated.zoneId,
        pinCode: validated.pinCode.trim(),
        areaName: validated.areaName.trim(),
        city: validated.city.trim(),
        state: validated.state.trim(),
        isActive: validated.isActive ?? true,
      },
      include: { zone: true },
    });
    return sendSuccess(res, area, 'Area & Pin Code mapped successfully', 201);
  }

  // Admin: Delete Area
  public static async deleteArea(req: Request, res: Response) {
    const { id } = req.params;
    await prisma.area.delete({ where: { id } });
    return sendSuccess(res, null, 'Area mapping removed');
  }
}
