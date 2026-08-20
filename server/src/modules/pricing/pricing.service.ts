import { prisma } from '../../config/db';

export interface PriceCalculationInput {
  pickupPinCode: string;
  dropPinCode: string;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  actualWeightKg: number;
  orderType: 'B2B' | 'B2C';
  paymentType: 'PREPAID' | 'COD';
}

export interface PriceCalculationResult {
  pickupZone: {
    id: string;
    name: string;
    code: string;
    areaName: string;
    city: string;
  };
  dropZone: {
    id: string;
    name: string;
    code: string;
    areaName: string;
    city: string;
  };
  zoneType: 'INTRA' | 'INTER';
  dimensions: {
    lengthCm: number;
    breadthCm: number;
    heightCm: number;
  };
  actualWeightKg: number;
  volumetricWeightKg: number;
  billableWeightKg: number;
  billableWeightReason: string;
  rateCard: {
    id: string;
    name: string;
    baseRate: number;
    baseWeightLimit: number;
    perKgRate: number;
    codSurchargePct: number;
    minCodFee: number;
  };
  baseCharge: number;
  weightCharge: number;
  subtotal: number;
  codSurcharge: number;
  totalCharge: number;
}

export class PricingService {
  /**
   * Detects Zone from Pin Code using the Area registry in Database
   */
  public static async detectZoneByPin(pinCode: string) {
    const area = await prisma.area.findFirst({
      where: { pinCode: pinCode.trim(), isActive: true },
      include: { zone: true },
    });

    if (!area || !area.zone || !area.zone.isActive) {
      throw new Error(
        `Pin Code '${pinCode}' is not serviceable or not mapped to any active delivery zone.`
      );
    }

    return {
      zoneId: area.zone.id,
      zoneName: area.zone.name,
      zoneCode: area.zone.code,
      areaName: area.areaName,
      city: area.city,
    };
  }

  /**
   * Calculates volumetric weight using standard formula: (L x B x H) / 5000
   */
  public static calculateVolumetricWeight(
    lengthCm: number,
    breadthCm: number,
    heightCm: number
  ): number {
    if (lengthCm <= 0 || breadthCm <= 0 || heightCm <= 0) {
      throw new Error('Package dimensions (Length, Breadth, Height) must be positive values greater than 0.');
    }
    const raw = (lengthCm * breadthCm * heightCm) / 5000;
    return Math.round(raw * 1000) / 1000; // Round to 3 decimal places
  }

  /**
   * Complete Rate Calculation Engine
   */
  public static async calculatePrice(input: PriceCalculationInput): Promise<PriceCalculationResult> {
    const {
      pickupPinCode,
      dropPinCode,
      lengthCm,
      breadthCm,
      heightCm,
      actualWeightKg,
      orderType,
      paymentType,
    } = input;

    if (actualWeightKg <= 0) {
      throw new Error('Actual weight must be greater than 0 kg.');
    }

    // 1. Detect Pickup and Drop Zones
    const pickupZoneInfo = await this.detectZoneByPin(pickupPinCode);
    const dropZoneInfo = await this.detectZoneByPin(dropPinCode);

    // 2. Determine Zone Type (INTRA or INTER)
    const isIntraZone = pickupZoneInfo.zoneId === dropZoneInfo.zoneId;
    const zoneType: 'INTRA' | 'INTER' = isIntraZone ? 'INTRA' : 'INTER';

    // 3. Calculate Volumetric Weight and Determine Billable Weight
    const volumetricWeightKg = this.calculateVolumetricWeight(lengthCm, breadthCm, heightCm);
    const billableWeightKg = Math.max(actualWeightKg, volumetricWeightKg);
    const billableWeightReason =
      volumetricWeightKg > actualWeightKg
        ? `Volumetric weight (${volumetricWeightKg} kg) exceeds actual weight (${actualWeightKg} kg) based on formula (L×B×H)/5000.`
        : `Actual weight (${actualWeightKg} kg) is greater than or equal to volumetric weight (${volumetricWeightKg} kg).`;

    // 4. Resolve Rate Card from Database (Zero Hardcoding)
    // First try route-specific rate card if configured, otherwise generic zoneType + orderType card
    let rateCard = await prisma.rateCard.findFirst({
      where: {
        isActive: true,
        zoneType,
        orderType,
        fromZoneId: pickupZoneInfo.zoneId,
        toZoneId: dropZoneInfo.zoneId,
      },
    });

    if (!rateCard) {
      rateCard = await prisma.rateCard.findFirst({
        where: {
          isActive: true,
          zoneType,
          orderType,
          fromZoneId: null,
          toZoneId: null,
        },
      });
    }

    if (!rateCard) {
      throw new Error(
        `No active rate card configured for Zone Type: '${zoneType}' and Order Type: '${orderType}'. Please configure a rate card in the admin portal.`
      );
    }

    // 5. Compute Charges
    const baseCharge = rateCard.baseRate;
    let weightCharge = 0;

    if (billableWeightKg > rateCard.baseWeightLimit) {
      const extraWeight = billableWeightKg - rateCard.baseWeightLimit;
      weightCharge = extraWeight * rateCard.perKgRate;
    }

    // Round subtotal
    const subtotal = Math.round((baseCharge + weightCharge) * 100) / 100;

    // 6. Compute COD Surcharge
    let codSurcharge = 0;
    if (paymentType === 'COD') {
      const pctFee = (subtotal * rateCard.codSurchargePct) / 100;
      codSurcharge = Math.max(pctFee, rateCard.minCodFee);
      codSurcharge = Math.round(codSurcharge * 100) / 100;
    }

    const totalCharge = Math.round((subtotal + codSurcharge) * 100) / 100;

    return {
      pickupZone: {
        id: pickupZoneInfo.zoneId,
        name: pickupZoneInfo.zoneName,
        code: pickupZoneInfo.zoneCode,
        areaName: pickupZoneInfo.areaName,
        city: pickupZoneInfo.city,
      },
      dropZone: {
        id: dropZoneInfo.zoneId,
        name: dropZoneInfo.zoneName,
        code: dropZoneInfo.zoneCode,
        areaName: dropZoneInfo.areaName,
        city: dropZoneInfo.city,
      },
      zoneType,
      dimensions: { lengthCm, breadthCm, heightCm },
      actualWeightKg,
      volumetricWeightKg,
      billableWeightKg,
      billableWeightReason,
      rateCard: {
        id: rateCard.id,
        name: rateCard.name,
        baseRate: rateCard.baseRate,
        baseWeightLimit: rateCard.baseWeightLimit,
        perKgRate: rateCard.perKgRate,
        codSurchargePct: rateCard.codSurchargePct,
        minCodFee: rateCard.minCodFee,
      },
      baseCharge: Math.round(baseCharge * 100) / 100,
      weightCharge: Math.round(weightCharge * 100) / 100,
      subtotal,
      codSurcharge,
      totalCharge,
    };
  }
}
