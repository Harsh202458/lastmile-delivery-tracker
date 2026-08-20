export type Role = 'CUSTOMER' | 'AGENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  deliveryAgent?: {
    id: string;
    zoneId: string;
    zoneName: string;
    vehicleType?: string;
    vehicleNumber?: string;
    availability: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  } | null;
}

export interface Zone {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  areas?: Area[];
  _count?: { areas: number; agents: number };
}

export interface Area {
  id: string;
  zoneId: string;
  pinCode: string;
  areaName: string;
  city: string;
  state: string;
  isActive: boolean;
  zone?: Zone;
}

export interface RateCard {
  id: string;
  name: string;
  zoneType: 'INTRA' | 'INTER';
  orderType: 'B2B' | 'B2C';
  baseRate: number;
  baseWeightLimit: number;
  perKgRate: number;
  codSurchargePct: number;
  minCodFee: number;
  fromZoneId?: string | null;
  toZoneId?: string | null;
  isActive: boolean;
  fromZone?: Zone;
  toZone?: Zone;
}

export interface DeliveryAgent {
  id: string;
  userId: string;
  zoneId: string;
  vehicleType?: string;
  vehicleNumber?: string;
  phone?: string;
  availability: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  currentLat?: number;
  currentLng?: number;
  maxCapacityKg: number;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    isActive: boolean;
  };
  zone: Zone;
  _count?: { assignedOrders: number };
}

export type OrderStatus =
  | 'CREATED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RESCHEDULED';

export interface TrackingHistoryItem {
  id: string;
  orderId: string;
  status: OrderStatus;
  actorId?: string;
  actorName?: string;
  actorRole: 'CUSTOMER' | 'AGENT' | 'ADMIN' | 'SYSTEM';
  note?: string;
  location?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  createdById: string;
  pickupAddress: string;
  pickupPinCode: string;
  pickupZoneId?: string;
  dropAddress: string;
  dropPinCode: string;
  dropZoneId?: string;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
  billableWeightKg: number;
  orderType: 'B2B' | 'B2C';
  paymentType: 'PREPAID' | 'COD';
  rateCardId?: string;
  baseCharge: number;
  weightCharge: number;
  codSurcharge: number;
  totalCharge: number;
  status: OrderStatus;
  assignedAgentId?: string | null;
  failureReason?: string | null;
  failureCount: number;
  scheduledDate?: string | null;
  preferredTimeSlot?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: { id: string; name: string; email: string; phone?: string };
  pickupZone?: Zone;
  dropZone?: Zone;
  rateCard?: RateCard;
  assignedAgent?: {
    id: string;
    user: { name: string; phone?: string; email: string };
    zone: Zone;
    vehicleNumber?: string;
  } | null;
  trackingHistory?: TrackingHistoryItem[];
}

export interface PriceCalculationResult {
  pickupZone: { id: string; name: string; code: string; areaName: string; city: string };
  dropZone: { id: string; name: string; code: string; areaName: string; city: string };
  zoneType: 'INTRA' | 'INTER';
  dimensions: { lengthCm: number; breadthCm: number; heightCm: number };
  actualWeightKg: number;
  volumetricWeightKg: number;
  billableWeightKg: number;
  billableWeightReason: string;
  rateCard: RateCard;
  baseCharge: number;
  weightCharge: number;
  subtotal: number;
  codSurcharge: number;
  totalCharge: number;
}

export interface NotificationLog {
  id: string;
  userId?: string;
  orderId?: string;
  channel: 'EMAIL' | 'SMS';
  recipient: string;
  subject?: string;
  body: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  errorMessage?: string;
  sentAt?: string;
  createdAt: string;
  order?: { orderNumber: string };
  user?: { name: string; email: string };
}
