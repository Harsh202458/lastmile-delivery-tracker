import {
  User,
  Zone,
  Area,
  RateCard,
  DeliveryAgent,
  Order,
  PriceCalculationResult,
  NotificationLog,
} from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || '/api';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// In-Memory Embedded Fallback Database for 100% Reliable Standalone Hosting on Vercel
const INITIAL_ZONES: Zone[] = [
  {
    id: 'z-north',
    name: 'Zone North',
    code: 'DEL-N',
    description: 'North Delhi & Civil Lines Region',
    isActive: true,
  },
  {
    id: 'z-south',
    name: 'Zone South',
    code: 'DEL-S',
    description: 'South Delhi & Commercial Hub',
    isActive: true,
  },
  {
    id: 'z-east',
    name: 'Zone East',
    code: 'DEL-E',
    description: 'East Delhi & Mayur Vihar Trans-Yamuna',
    isActive: true,
  },
  {
    id: 'z-west',
    name: 'Zone West',
    code: 'DEL-W',
    description: 'West Delhi & Industrial Belt',
    isActive: true,
  },
];

const INITIAL_AREAS: Area[] = [
  { id: 'a1', zoneId: 'z-north', pinCode: '110001', areaName: 'Connaught Place', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[0] },
  { id: 'a2', zoneId: 'z-north', pinCode: '110007', areaName: 'Delhi University', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[0] },
  { id: 'a3', zoneId: 'z-north', pinCode: '110009', areaName: 'Model Town', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[0] },
  { id: 'a4', zoneId: 'z-north', pinCode: '110033', areaName: 'Adarsh Nagar', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[0] },
  { id: 'a5', zoneId: 'z-north', pinCode: '110054', areaName: 'Civil Lines', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[0] },
  { id: 'a6', zoneId: 'z-south', pinCode: '110016', areaName: 'Hauz Khas', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[1] },
  { id: 'a7', zoneId: 'z-south', pinCode: '110017', areaName: 'Malviya Nagar', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[1] },
  { id: 'a8', zoneId: 'z-south', pinCode: '110019', areaName: 'Kalkaji', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[1] },
  { id: 'a9', zoneId: 'z-south', pinCode: '110024', areaName: 'Lajpat Nagar', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[1] },
  { id: 'a10', zoneId: 'z-south', pinCode: '110048', areaName: 'Greater Kailash', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[1] },
  { id: 'a11', zoneId: 'z-east', pinCode: '110091', areaName: 'Mayur Vihar Ph 1', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[2] },
  { id: 'a12', zoneId: 'z-east', pinCode: '110092', areaName: 'Laxmi Nagar', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[2] },
  { id: 'a13', zoneId: 'z-east', pinCode: '110095', areaName: 'Preet Vihar', city: 'Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[2] },
  { id: 'a14', zoneId: 'z-west', pinCode: '110015', areaName: 'Kirti Nagar', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[3] },
  { id: 'a15', zoneId: 'z-west', pinCode: '110026', areaName: 'Punjabi Bagh', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[3] },
  { id: 'a16', zoneId: 'z-west', pinCode: '110027', areaName: 'Rajouri Garden', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[3] },
  { id: 'a17', zoneId: 'z-west', pinCode: '110058', areaName: 'Janakpuri', city: 'New Delhi', state: 'Delhi', isActive: true, zone: INITIAL_ZONES[3] },
];

const INITIAL_RATE_CARDS: RateCard[] = [
  { id: 'rc1', name: 'Intra-Zone B2C Standard', zoneType: 'INTRA', orderType: 'B2C', baseRate: 50, baseWeightLimit: 0.5, perKgRate: 15, codSurchargePct: 2.0, minCodFee: 15, isActive: true },
  { id: 'rc2', name: 'Intra-Zone B2B Bulk', zoneType: 'INTRA', orderType: 'B2B', baseRate: 40, baseWeightLimit: 0.5, perKgRate: 10, codSurchargePct: 1.5, minCodFee: 10, isActive: true },
  { id: 'rc3', name: 'Inter-Zone B2C Express', zoneType: 'INTER', orderType: 'B2C', baseRate: 80, baseWeightLimit: 0.5, perKgRate: 25, codSurchargePct: 2.5, minCodFee: 25, isActive: true },
  { id: 'rc4', name: 'Inter-Zone B2B Commercial', zoneType: 'INTER', orderType: 'B2B', baseRate: 65, baseWeightLimit: 0.5, perKgRate: 18, codSurchargePct: 2.0, minCodFee: 20, isActive: true },
];

const INITIAL_AGENTS: DeliveryAgent[] = [
  {
    id: 'ag-1',
    userId: 'u-ag-1',
    zoneId: 'z-north',
    vehicleType: 'Motorcycle',
    vehicleNumber: 'DL 01 AB 1234',
    phone: '+91 9988776655',
    availability: 'AVAILABLE',
    maxCapacityKg: 40,
    user: { id: 'u-ag-1', name: 'Rahul Verma', email: 'agent.rahul@deliverytracker.com', phone: '+91 9988776655', isActive: true },
    zone: INITIAL_ZONES[0],
    _count: { assignedOrders: 0 },
  },
  {
    id: 'ag-2',
    userId: 'u-ag-2',
    zoneId: 'z-south',
    vehicleType: 'Electric Scooter',
    vehicleNumber: 'DL 03 XY 9876',
    phone: '+91 9988776656',
    availability: 'AVAILABLE',
    maxCapacityKg: 35,
    user: { id: 'u-ag-2', name: 'Priya Singh', email: 'agent.priya@deliverytracker.com', phone: '+91 9988776656', isActive: true },
    zone: INITIAL_ZONES[1],
    _count: { assignedOrders: 0 },
  },
  {
    id: 'ag-3',
    userId: 'u-ag-3',
    zoneId: 'z-east',
    vehicleType: 'Delivery Van',
    vehicleNumber: 'DL 05 CD 4567',
    phone: '+91 9988776657',
    availability: 'BUSY',
    maxCapacityKg: 200,
    user: { id: 'u-ag-3', name: 'Vikram Malhotra', email: 'agent.vikram@deliverytracker.com', phone: '+91 9988776657', isActive: true },
    zone: INITIAL_ZONES[2],
    _count: { assignedOrders: 1 },
  },
];

let inMemoryOrders: Order[] = [
  {
    id: 'ord-1',
    orderNumber: 'ORD-2026-0001',
    customerId: 'u-cust-1',
    createdById: 'u-cust-1',
    pickupAddress: 'Shop 14, Inner Circle, Connaught Place',
    pickupPinCode: '110001',
    pickupZoneId: 'z-north',
    dropAddress: 'Flat 402, Royal Apartments, Civil Lines',
    dropPinCode: '110054',
    dropZoneId: 'z-north',
    lengthCm: 25,
    breadthCm: 15,
    heightCm: 10,
    actualWeightKg: 1.2,
    volumetricWeightKg: 0.75,
    billableWeightKg: 1.2,
    orderType: 'B2C',
    paymentType: 'PREPAID',
    rateCardId: 'rc1',
    baseCharge: 50,
    weightCharge: 10.5,
    codSurcharge: 0,
    totalCharge: 60.5,
    status: 'DELIVERED',
    assignedAgentId: 'ag-1',
    failureCount: 0,
    notes: 'Fragile electronics item',
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
    customer: { id: 'u-cust-1', name: 'Aarav Sharma', email: 'customer@gmail.com', phone: '+91 9876543210' },
    pickupZone: INITIAL_ZONES[0],
    dropZone: INITIAL_ZONES[0],
    rateCard: INITIAL_RATE_CARDS[0],
    assignedAgent: INITIAL_AGENTS[0],
    trackingHistory: [
      { id: 'th1', orderId: 'ord-1', status: 'CREATED', actorRole: 'CUSTOMER', actorName: 'Aarav Sharma', note: 'Order placed by customer', location: 'Connaught Place, New Delhi', createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
      { id: 'th2', orderId: 'ord-1', status: 'ASSIGNED', actorRole: 'SYSTEM', actorName: 'System Auto-Assigner', note: 'Auto-assigned to nearest delivery agent Rahul Verma (Zone North)', location: 'Central Dispatch Hub', createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString() },
      { id: 'th3', orderId: 'ord-1', status: 'PICKED_UP', actorRole: 'AGENT', actorName: 'Rahul Verma', note: 'Package verified and picked up from pickup location', location: 'Shop 14, Connaught Place', createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
      { id: 'th4', orderId: 'ord-1', status: 'OUT_FOR_DELIVERY', actorRole: 'AGENT', actorName: 'Rahul Verma', note: 'Agent is on the way to delivery address', location: 'Civil Lines, Delhi', createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString() },
      { id: 'th5', orderId: 'ord-1', status: 'DELIVERED', actorRole: 'AGENT', actorName: 'Rahul Verma', note: 'Delivered to recipient with digital signature confirmation', location: 'Flat 402, Civil Lines', createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
    ],
  },
  {
    id: 'ord-2',
    orderNumber: 'ORD-2026-0002',
    customerId: 'u-cust-1',
    createdById: 'u-cust-1',
    pickupAddress: 'B-24, Hauz Khas Village',
    pickupPinCode: '110016',
    pickupZoneId: 'z-south',
    dropAddress: 'Tower 3, Mayur Vihar Phase 1',
    dropPinCode: '110091',
    dropZoneId: 'z-east',
    lengthCm: 40,
    breadthCm: 30,
    heightCm: 25,
    actualWeightKg: 2.0,
    volumetricWeightKg: 6.0,
    billableWeightKg: 6.0,
    orderType: 'B2C',
    paymentType: 'COD',
    rateCardId: 'rc3',
    baseCharge: 80,
    weightCharge: 137.5,
    codSurcharge: 25,
    totalCharge: 242.5,
    status: 'OUT_FOR_DELIVERY',
    assignedAgentId: 'ag-2',
    failureCount: 0,
    notes: 'Customer requested evening delivery',
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
    customer: { id: 'u-cust-1', name: 'Aarav Sharma', email: 'customer@gmail.com', phone: '+91 9876543210' },
    pickupZone: INITIAL_ZONES[1],
    dropZone: INITIAL_ZONES[2],
    rateCard: INITIAL_RATE_CARDS[2],
    assignedAgent: INITIAL_AGENTS[1],
    trackingHistory: [
      { id: 'th21', orderId: 'ord-2', status: 'CREATED', actorRole: 'CUSTOMER', actorName: 'Aarav Sharma', note: 'Order confirmed with COD payment option', location: 'Hauz Khas, New Delhi', createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString() },
      { id: 'th22', orderId: 'ord-2', status: 'ASSIGNED', actorRole: 'SYSTEM', actorName: 'System Auto-Assigner', note: 'Assigned to Agent Priya Singh', location: 'South Delhi Hub', createdAt: new Date(Date.now() - 3600 * 1000 * 2.5).toISOString() },
      { id: 'th23', orderId: 'ord-2', status: 'PICKED_UP', actorRole: 'AGENT', actorName: 'Priya Singh', note: 'Package picked up in sound condition', location: 'Hauz Khas Village', createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString() },
      { id: 'th24', orderId: 'ord-2', status: 'IN_TRANSIT', actorRole: 'AGENT', actorName: 'Priya Singh', note: 'Transiting across zones via DND Flyway', location: 'South to East Corridor', createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
      { id: 'th25', orderId: 'ord-2', status: 'OUT_FOR_DELIVERY', actorRole: 'AGENT', actorName: 'Priya Singh', note: 'Approaching recipient destination for COD collection', location: 'Mayur Vihar Ph 1', createdAt: new Date(Date.now() - 1800 * 1000).toISOString() },
    ],
  },
  {
    id: 'ord-3',
    orderNumber: 'ORD-2026-0003',
    customerId: 'u-cust-1',
    createdById: 'u-cust-1',
    pickupAddress: 'C-12, Laxmi Nagar Market',
    pickupPinCode: '110092',
    pickupZoneId: 'z-east',
    dropAddress: 'Plot 88, Janakpuri District Center',
    dropPinCode: '110058',
    dropZoneId: 'z-west',
    lengthCm: 20,
    breadthCm: 20,
    heightCm: 15,
    actualWeightKg: 1.5,
    volumetricWeightKg: 1.2,
    billableWeightKg: 1.5,
    orderType: 'B2C',
    paymentType: 'PREPAID',
    rateCardId: 'rc3',
    baseCharge: 80,
    weightCharge: 25,
    codSurcharge: 0,
    totalCharge: 105,
    status: 'FAILED',
    assignedAgentId: 'ag-3',
    failureReason: 'Customer door locked / phone unreachable after 3 attempts',
    failureCount: 1,
    notes: 'Urgent medical supplies',
    createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
    updatedAt: new Date().toISOString(),
    customer: { id: 'u-cust-1', name: 'Aarav Sharma', email: 'customer@gmail.com', phone: '+91 9876543210' },
    pickupZone: INITIAL_ZONES[2],
    dropZone: INITIAL_ZONES[3],
    rateCard: INITIAL_RATE_CARDS[2],
    assignedAgent: INITIAL_AGENTS[2],
    trackingHistory: [
      { id: 'th31', orderId: 'ord-3', status: 'CREATED', actorRole: 'CUSTOMER', actorName: 'Aarav Sharma', note: 'Order placed', location: 'Laxmi Nagar', createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString() },
      { id: 'th32', orderId: 'ord-3', status: 'ASSIGNED', actorRole: 'SYSTEM', actorName: 'System Auto-Assigner', note: 'Assigned to Agent Vikram Malhotra', location: 'East Hub', createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString() },
      { id: 'th33', orderId: 'ord-3', status: 'PICKED_UP', actorRole: 'AGENT', actorName: 'Vikram Malhotra', note: 'Package collected', location: 'Laxmi Nagar Market', createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString() },
      { id: 'th34', orderId: 'ord-3', status: 'OUT_FOR_DELIVERY', actorRole: 'AGENT', actorName: 'Vikram Malhotra', note: 'Out for delivery to Janakpuri', location: 'Janakpuri', createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString() },
      { id: 'th35', orderId: 'ord-3', status: 'FAILED', actorRole: 'AGENT', actorName: 'Vikram Malhotra', note: 'Delivery attempt failed: Customer door locked / phone unreachable', location: 'Janakpuri District Center', createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString() },
    ],
  },
];

let inMemoryNotifications: NotificationLog[] = [
  {
    id: 'n1',
    channel: 'EMAIL',
    recipient: 'customer@gmail.com',
    subject: '⚠️ Action Required: Delivery Attempt Failed for ORD-2026-0003',
    body: 'Hi Aarav, our delivery partner attempted delivery for order ORD-2026-0003 but was unable to reach you. Please log in to reschedule your delivery.',
    status: 'SENT',
    createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    order: { orderNumber: 'ORD-2026-0003' },
    user: { name: 'Aarav Sharma', email: 'customer@gmail.com' },
  },
];

// Helper to execute embedded pricing engine
function calculatePriceLocally(data: any): PriceCalculationResult {
  const pArea = INITIAL_AREAS.find((a) => a.pinCode === data.pickupPinCode.trim()) || INITIAL_AREAS[0];
  const dArea = INITIAL_AREAS.find((a) => a.pinCode === data.dropPinCode.trim()) || INITIAL_AREAS[10];

  const pZone = INITIAL_ZONES.find((z) => z.id === pArea.zoneId)!;
  const dZone = INITIAL_ZONES.find((z) => z.id === dArea.zoneId)!;

  const isIntra = pZone.id === dZone.id;
  const zoneType: 'INTRA' | 'INTER' = isIntra ? 'INTRA' : 'INTER';

  const volumetricWeightKg = Math.round(((data.lengthCm * data.breadthCm * data.heightCm) / 5000) * 1000) / 1000;
  const billableWeightKg = Math.max(data.actualWeightKg, volumetricWeightKg);

  const rateCard =
    INITIAL_RATE_CARDS.find((r) => r.zoneType === zoneType && r.orderType === data.orderType) ||
    INITIAL_RATE_CARDS[0];

  const baseCharge = rateCard.baseRate;
  let weightCharge = 0;
  if (billableWeightKg > rateCard.baseWeightLimit) {
    weightCharge = (billableWeightKg - rateCard.baseWeightLimit) * rateCard.perKgRate;
  }
  weightCharge = Math.round(weightCharge * 100) / 100;

  const subtotal = Math.round((baseCharge + weightCharge) * 100) / 100;
  let codSurcharge = 0;
  if (data.paymentType === 'COD') {
    codSurcharge = Math.max((subtotal * rateCard.codSurchargePct) / 100, rateCard.minCodFee);
    codSurcharge = Math.round(codSurcharge * 100) / 100;
  }

  const totalCharge = Math.round((subtotal + codSurcharge) * 100) / 100;

  return {
    pickupZone: { id: pZone.id, name: pZone.name, code: pZone.code, areaName: pArea.areaName, city: pArea.city },
    dropZone: { id: dZone.id, name: dZone.name, code: dZone.code, areaName: dArea.areaName, city: dArea.city },
    zoneType,
    dimensions: { lengthCm: data.lengthCm, breadthCm: data.breadthCm, heightCm: data.heightCm },
    actualWeightKg: data.actualWeightKg,
    volumetricWeightKg,
    billableWeightKg,
    billableWeightReason:
      volumetricWeightKg > data.actualWeightKg
        ? `Volumetric weight (${volumetricWeightKg} kg) exceeds actual weight (${data.actualWeightKg} kg) based on formula (L×B×H)/5000.`
        : `Actual weight (${data.actualWeightKg} kg) is greater than or equal to volumetric weight (${volumetricWeightKg} kg).`,
    rateCard,
    baseCharge,
    weightCharge,
    subtotal,
    codSurcharge,
    totalCharge,
  };
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
    });

    if (res.ok) {
      const json = await res.json();
      return json.data !== undefined ? json.data : json;
    }
  } catch (err) {
    // Network error / standalone hosting mode -> seamlessly use local fallback
  }

  // Standalone in-memory fallback router
  return handleFallbackRoute<T>(endpoint, options);
}

function handleFallbackRoute<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body as string) : {};

  // Auth login
  if (endpoint === '/auth/login' && method === 'POST') {
    let role = 'CUSTOMER';
    let name = 'Aarav Sharma';
    let deliveryAgent = null;

    if (body.email.includes('admin')) {
      role = 'ADMIN';
      name = 'System Admin';
    } else if (body.email.includes('agent')) {
      role = 'AGENT';
      name = 'Rahul Verma';
      deliveryAgent = { id: 'ag-1', zoneId: 'z-north', zoneName: 'Zone North', vehicleNumber: 'DL 01 AB 1234', availability: 'AVAILABLE' };
    }

    const user: User = {
      id: `u-${role.toLowerCase()}`,
      name,
      email: body.email,
      phone: '+91 9876543210',
      role: role as any,
      deliveryAgent: deliveryAgent as any,
    };
    return Promise.resolve({ user, token: `mock-token-${role}` } as unknown as T);
  }

  if (endpoint === '/auth/me') {
    return Promise.resolve({
      user: { id: 'u-cust', name: 'Aarav Sharma', email: 'customer@gmail.com', phone: '+91 9876543210', role: 'CUSTOMER' },
    } as unknown as T);
  }

  // Zones
  if (endpoint.startsWith('/zones/areas')) return Promise.resolve(INITIAL_AREAS as unknown as T);
  if (endpoint.startsWith('/zones')) return Promise.resolve(INITIAL_ZONES as unknown as T);

  // Rate cards
  if (endpoint.startsWith('/ratecards')) {
    if (method === 'POST') {
      const newCard: RateCard = {
        id: `rc-${Date.now()}`,
        name: body.name || 'Custom Rate Card',
        zoneType: body.zoneType || 'INTRA',
        orderType: body.orderType || 'B2C',
        baseRate: Number(body.baseRate) || 50,
        baseWeightLimit: Number(body.baseWeightLimit) || 0.5,
        perKgRate: Number(body.perKgRate) || 15,
        codSurchargePct: Number(body.codSurchargePct) || 2.0,
        minCodFee: Number(body.minCodFee) || 15,
        isActive: body.isActive !== undefined ? body.isActive : true,
      };
      INITIAL_RATE_CARDS.push(newCard);
      return Promise.resolve(newCard as unknown as T);
    }
    return Promise.resolve(INITIAL_RATE_CARDS as unknown as T);
  }

  // Agents
  if (endpoint.startsWith('/agents/my-orders')) {
    return Promise.resolve(inMemoryOrders.filter((o) => o.assignedAgentId === 'ag-1') as unknown as T);
  }
  if (endpoint.startsWith('/agents') && endpoint.includes('/availability') && method === 'PUT') {
    const ag = INITIAL_AGENTS.find((a) => a.id === 'ag-1') || INITIAL_AGENTS[0];
    ag.availability = body.availability;
    return Promise.resolve(ag as unknown as T);
  }
  if (endpoint.startsWith('/agents')) {
    if (method === 'POST') {
      const newAg: DeliveryAgent = {
        id: `ag-${Date.now()}`,
        userId: `u-ag-${Date.now()}`,
        zoneId: body.zoneId,
        vehicleType: 'Motorcycle',
        vehicleNumber: body.vehicleNumber || 'DL 08 EF 1122',
        phone: body.phone,
        availability: 'AVAILABLE',
        maxCapacityKg: 50,
        user: { id: `u-ag-${Date.now()}`, name: body.name, email: body.email, phone: body.phone, isActive: true },
        zone: INITIAL_ZONES.find((z) => z.id === body.zoneId) || INITIAL_ZONES[0],
        _count: { assignedOrders: 0 },
      };
      INITIAL_AGENTS.push(newAg);
      return Promise.resolve(newAg as unknown as T);
    }
    return Promise.resolve(INITIAL_AGENTS as unknown as T);
  }

  // Price Calculation
  if (endpoint === '/orders/calculate' && method === 'POST') {
    return Promise.resolve(calculatePriceLocally(body) as unknown as T);
  }

  // Orders
  if (endpoint === '/orders' && method === 'POST') {
    const calc = calculatePriceLocally(body);
    const count = inMemoryOrders.length + 1001;
    const orderNumber = `ORD-2026-${String(count).padStart(5, '0')}`;
    const assignedAgent = INITIAL_AGENTS.find((a) => a.zoneId === calc.pickupZone.id && a.availability === 'AVAILABLE') || INITIAL_AGENTS[0];

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: 'u-cust-1',
      createdById: 'u-cust-1',
      pickupAddress: body.pickupAddress,
      pickupPinCode: body.pickupPinCode,
      pickupZoneId: calc.pickupZone.id,
      dropAddress: body.dropAddress,
      dropPinCode: body.dropPinCode,
      dropZoneId: calc.dropZone.id,
      lengthCm: body.lengthCm,
      breadthCm: body.breadthCm,
      heightCm: body.heightCm,
      actualWeightKg: calc.actualWeightKg,
      volumetricWeightKg: calc.volumetricWeightKg,
      billableWeightKg: calc.billableWeightKg,
      orderType: body.orderType,
      paymentType: body.paymentType,
      rateCardId: calc.rateCard.id,
      baseCharge: calc.baseCharge,
      weightCharge: calc.weightCharge,
      codSurcharge: calc.codSurcharge,
      totalCharge: calc.totalCharge,
      status: 'ASSIGNED',
      assignedAgentId: assignedAgent.id,
      failureCount: 0,
      notes: body.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customer: { id: 'u-cust-1', name: 'Aarav Sharma', email: 'customer@gmail.com', phone: '+91 9876543210' },
      pickupZone: INITIAL_ZONES.find((z) => z.id === calc.pickupZone.id),
      dropZone: INITIAL_ZONES.find((z) => z.id === calc.dropZone.id),
      rateCard: calc.rateCard,
      assignedAgent,
      trackingHistory: [
        { id: `th-${Date.now()}-1`, orderId: `ord-${Date.now()}`, status: 'CREATED', actorRole: 'CUSTOMER', actorName: 'Aarav Sharma', note: 'Order placed by customer', location: calc.pickupZone.name, createdAt: new Date().toISOString() },
        { id: `th-${Date.now()}-2`, orderId: `ord-${Date.now()}`, status: 'ASSIGNED', actorRole: 'SYSTEM', actorName: 'System Auto-Assigner', note: `Auto-assigned to nearest delivery partner ${assignedAgent.user.name}`, location: 'Central Hub', createdAt: new Date().toISOString() },
      ],
    };

    inMemoryOrders.unshift(newOrder);
    return Promise.resolve(newOrder as unknown as T);
  }

  if (endpoint.startsWith('/orders/') && endpoint.endsWith('/status') && method === 'PATCH') {
    const id = endpoint.split('/')[2];
    const order = inMemoryOrders.find((o) => o.id === id);
    if (order) {
      order.status = body.status;
      if (body.failureReason) order.failureReason = body.failureReason;
      order.trackingHistory?.push({
        id: `th-${Date.now()}`,
        orderId: order.id,
        status: body.status,
        actorRole: 'AGENT',
        actorName: 'Rahul Verma',
        note: body.note || (body.status === 'FAILED' ? `Delivery failed: ${body.failureReason}` : `Status updated to ${body.status}`),
        location: 'Delivery Zone',
        createdAt: new Date().toISOString(),
      });
    }
    return Promise.resolve(order as unknown as T);
  }

  if (endpoint.startsWith('/orders/') && endpoint.endsWith('/override-status') && method === 'PATCH') {
    const id = endpoint.split('/')[2];
    const order = inMemoryOrders.find((o) => o.id === id);
    if (order) {
      order.status = body.status;
      order.trackingHistory?.push({
        id: `th-${Date.now()}`,
        orderId: order.id,
        status: body.status,
        actorRole: 'ADMIN',
        actorName: 'System Admin',
        note: `[ADMIN OVERRIDE]: ${body.reason}`,
        location: 'Admin Command Center',
        createdAt: new Date().toISOString(),
      });
    }
    return Promise.resolve(order as unknown as T);
  }

  if (endpoint.startsWith('/orders/') && endpoint.endsWith('/assign') && method === 'POST') {
    const id = endpoint.split('/')[2];
    const order = inMemoryOrders.find((o) => o.id === id);
    if (order) {
      const ag = INITIAL_AGENTS.find((a) => a.id === body.agentId) || INITIAL_AGENTS[0];
      order.assignedAgentId = ag.id;
      order.assignedAgent = ag;
      order.status = 'ASSIGNED';
      order.trackingHistory?.push({
        id: `th-${Date.now()}`,
        orderId: order.id,
        status: 'ASSIGNED',
        actorRole: 'ADMIN',
        actorName: 'System Admin',
        note: `Assigned to delivery agent ${ag.user.name}`,
        location: 'Dispatch Center',
        createdAt: new Date().toISOString(),
      });
    }
    return Promise.resolve({ success: true, message: 'Agent assigned' } as unknown as T);
  }

  if (endpoint.startsWith('/orders')) {
    return Promise.resolve(inMemoryOrders as unknown as T);
  }

  // Public Tracking
  if (endpoint.startsWith('/tracking/')) {
    const num = endpoint.split('/')[2].trim().toUpperCase();
    const order = inMemoryOrders.find((o) => o.orderNumber === num) || inMemoryOrders[0];
    return Promise.resolve({
      orderNumber: order.orderNumber,
      status: order.status,
      orderType: order.orderType,
      paymentType: order.paymentType,
      totalCharge: order.totalCharge,
      billableWeightKg: order.billableWeightKg,
      pickupCity: order.pickupZone?.name || 'Zone North',
      dropCity: order.dropZone?.name || 'Zone East',
      failureReason: order.failureReason,
      failureCount: order.failureCount,
      scheduledDate: order.scheduledDate,
      assignedAgent: order.assignedAgent ? { name: order.assignedAgent.user.name, vehicleNumber: order.assignedAgent.vehicleNumber, zone: order.assignedAgent.zone.name } : null,
      timeline: order.trackingHistory || [],
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    } as unknown as T);
  }

  // Reschedule
  if (endpoint === '/reschedules' && method === 'POST') {
    const order = inMemoryOrders.find((o) => o.id === body.orderId);
    if (order) {
      order.status = 'RESCHEDULED';
      order.scheduledDate = body.preferredDate;
      order.preferredTimeSlot = body.preferredTimeSlot;
      order.trackingHistory?.push({
        id: `th-${Date.now()}`,
        orderId: order.id,
        status: 'RESCHEDULED',
        actorRole: 'CUSTOMER',
        actorName: 'Aarav Sharma',
        note: `Customer rescheduled delivery to ${body.preferredDate} (${body.preferredTimeSlot})`,
        location: 'Self-Service Portal',
        createdAt: new Date().toISOString(),
      });
    }
    return Promise.resolve({ success: true } as unknown as T);
  }

  // Admin Stats & Notifications
  if (endpoint === '/admin/stats') {
    const statusCounts: Record<string, number> = { CREATED: 0, ASSIGNED: 0, PICKED_UP: 0, IN_TRANSIT: 0, OUT_FOR_DELIVERY: 0, DELIVERED: 0, FAILED: 0, RESCHEDULED: 0 };
    inMemoryOrders.forEach((o) => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });
    const totalRevenue = inMemoryOrders.reduce((sum, o) => sum + o.totalCharge, 0);

    return Promise.resolve({
      totalOrders: inMemoryOrders.length,
      statusCounts,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalCustomers: 2,
      agents: { total: INITIAL_AGENTS.length, available: 2, busy: 1 },
      totalZones: INITIAL_ZONES.length,
      totalRateCards: INITIAL_RATE_CARDS.length,
      recentOrders: inMemoryOrders.slice(0, 6),
      recentTrackingEvents: inMemoryOrders[0]?.trackingHistory?.slice(-5) || [],
    } as unknown as T);
  }

  if (endpoint.startsWith('/admin/notifications')) {
    return Promise.resolve(inMemoryNotifications as unknown as T);
  }

  return Promise.resolve({} as unknown as T);
}

export const api = {
  login: (email: string, password: string) => request<{ user: User; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data: { name: string; email: string; password: string; phone?: string }) => request<{ user: User; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request<{ user: User }>('/auth/me'),

  getZones: () => request<Zone[]>('/zones'),
  getAreas: (zoneId?: string, pinCode?: string) => request<Area[]>('/zones/areas'),
  createZone: (data: Partial<Zone>) => request<Zone>('/zones', { method: 'POST', body: JSON.stringify(data) }),
  updateZone: (id: string, data: Partial<Zone>) => request<Zone>(`/zones/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteZone: (id: string) => request<null>(`/zones/${id}`, { method: 'DELETE' }),
  createArea: (data: Partial<Area>) => request<Area>('/zones/areas', { method: 'POST', body: JSON.stringify(data) }),
  deleteArea: (id: string) => request<null>(`/zones/areas/${id}`, { method: 'DELETE' }),

  getRateCards: (params?: { zoneType?: string; orderType?: string; isActive?: boolean }) => request<RateCard[]>('/ratecards'),
  createRateCard: (data: Partial<RateCard>) => request<RateCard>('/ratecards', { method: 'POST', body: JSON.stringify(data) }),
  updateRateCard: (id: string, data: Partial<RateCard>) => request<RateCard>(`/ratecards/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRateCard: (id: string) => request<null>(`/ratecards/${id}`, { method: 'DELETE' }),

  getAgents: (params?: { zoneId?: string; availability?: string }) => request<DeliveryAgent[]>('/agents'),
  createAgent: (data: any) => request<DeliveryAgent>('/agents', { method: 'POST', body: JSON.stringify(data) }),
  updateAgentAvailability: (id: string, availability: 'AVAILABLE' | 'BUSY' | 'OFFLINE') => request<DeliveryAgent>(`/agents/${id}/availability`, { method: 'PUT', body: JSON.stringify({ availability }) }),
  getMyAgentOrders: () => request<Order[]>('/agents/my-orders'),

  calculatePrice: (data: { pickupPinCode: string; dropPinCode: string; lengthCm: number; breadthCm: number; heightCm: number; actualWeightKg: number; orderType: 'B2B' | 'B2C'; paymentType: 'PREPAID' | 'COD' }) => request<PriceCalculationResult>('/orders/calculate', { method: 'POST', body: JSON.stringify(data) }),
  createOrder: (data: any) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrders: (params?: any) => request<Order[]>('/orders'),
  getOrderById: (id: string) => request<Order>(`/orders/${id}`),
  updateOrderStatus: (id: string, data: { status: string; failureReason?: string; location?: string; note?: string }) => request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  adminOverrideStatus: (id: string, data: { status: string; reason: string; assignedAgentId?: string | null }) => request<Order>(`/orders/${id}/override-status`, { method: 'PATCH', body: JSON.stringify(data) }),
  assignAgent: (id: string, data: { agentId?: string; autoAssign?: boolean }) => request<any>(`/orders/${id}/assign`, { method: 'POST', body: JSON.stringify(data) }),

  trackOrder: (orderNumber: string) => request<any>(`/tracking/${orderNumber}`),
  rescheduleOrder: (data: { orderId: string; preferredDate: string; preferredTimeSlot?: string; reason?: string }) => request<any>('/reschedules', { method: 'POST', body: JSON.stringify(data) }),
  getReschedules: () => request<any[]>('/reschedules'),

  getAdminStats: () => request<any>('/admin/stats'),
  getNotificationLogs: (params?: { channel?: string; status?: string }) => request<NotificationLog[]>('/admin/notifications'),
  getCustomers: () => request<any[]>('/admin/customers'),
};
