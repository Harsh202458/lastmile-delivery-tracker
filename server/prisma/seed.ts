import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clear existing data in reverse order of dependencies
  await prisma.notification.deleteMany();
  await prisma.trackingHistory.deleteMany();
  await prisma.rescheduleRequest.deleteMany();
  await prisma.order.deleteMany();
  await prisma.deliveryAgent.deleteMany();
  await prisma.rateCard.deleteMany();
  await prisma.area.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing records.');

  // 2. Hash passwords
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const customerPassword = await bcrypt.hash('Customer@123', 10);
  const agentPassword = await bcrypt.hash('Agent@123', 10);

  // 3. Create Users
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@deliverytracker.com',
      passwordHash: adminPassword,
      phone: '+91 9000000001',
      role: 'ADMIN',
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'customer@gmail.com',
      passwordHash: customerPassword,
      phone: '+91 9876543210',
      role: 'CUSTOMER',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'B2B Logistics Corp',
      email: 'enterprise@b2bcorp.com',
      passwordHash: customerPassword,
      phone: '+91 9811223344',
      role: 'CUSTOMER',
    },
  });

  const agentUser1 = await prisma.user.create({
    data: {
      name: 'Rahul Verma',
      email: 'agent.rahul@deliverytracker.com',
      passwordHash: agentPassword,
      phone: '+91 9988776655',
      role: 'AGENT',
    },
  });

  const agentUser2 = await prisma.user.create({
    data: {
      name: 'Priya Singh',
      email: 'agent.priya@deliverytracker.com',
      passwordHash: agentPassword,
      phone: '+91 9988776656',
      role: 'AGENT',
    },
  });

  const agentUser3 = await prisma.user.create({
    data: {
      name: 'Vikram Malhotra',
      email: 'agent.vikram@deliverytracker.com',
      passwordHash: agentPassword,
      phone: '+91 9988776657',
      role: 'AGENT',
    },
  });

  console.log('👤 Users created successfully.');

  // 4. Create Zones
  const zoneNorth = await prisma.zone.create({
    data: {
      name: 'Zone North',
      code: 'DEL-N',
      description: 'North Delhi & Civil Lines Region',
    },
  });

  const zoneSouth = await prisma.zone.create({
    data: {
      name: 'Zone South',
      code: 'DEL-S',
      description: 'South Delhi & Commercial Hub',
    },
  });

  const zoneEast = await prisma.zone.create({
    data: {
      name: 'Zone East',
      code: 'DEL-E',
      description: 'East Delhi & Mayur Vihar Trans-Yamuna',
    },
  });

  const zoneWest = await prisma.zone.create({
    data: {
      name: 'Zone West',
      code: 'DEL-W',
      description: 'West Delhi & Industrial Belt',
    },
  });

  console.log('🗺️ Zones created.');

  // 5. Create Areas / Pin Codes
  const areasData = [
    // Zone North
    { zoneId: zoneNorth.id, pinCode: '110001', areaName: 'Connaught Place', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneNorth.id, pinCode: '110007', areaName: 'Delhi University', city: 'Delhi', state: 'Delhi' },
    { zoneId: zoneNorth.id, pinCode: '110009', areaName: 'Model Town', city: 'Delhi', state: 'Delhi' },
    { zoneId: zoneNorth.id, pinCode: '110033', areaName: 'Adarsh Nagar', city: 'Delhi', state: 'Delhi' },
    { zoneId: zoneNorth.id, pinCode: '110054', areaName: 'Civil Lines', city: 'Delhi', state: 'Delhi' },

    // Zone South
    { zoneId: zoneSouth.id, pinCode: '110016', areaName: 'Hauz Khas', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneSouth.id, pinCode: '110017', areaName: 'Malviya Nagar', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneSouth.id, pinCode: '110019', areaName: 'Kalkaji', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneSouth.id, pinCode: '110024', areaName: 'Lajpat Nagar', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneSouth.id, pinCode: '110048', areaName: 'Greater Kailash', city: 'New Delhi', state: 'Delhi' },

    // Zone East
    { zoneId: zoneEast.id, pinCode: '110091', areaName: 'Mayur Vihar Ph 1', city: 'Delhi', state: 'Delhi' },
    { zoneId: zoneEast.id, pinCode: '110092', areaName: 'Laxmi Nagar', city: 'Delhi', state: 'Delhi' },
    { zoneId: zoneEast.id, pinCode: '110095', areaName: 'Preet Vihar', city: 'Delhi', state: 'Delhi' },

    // Zone West
    { zoneId: zoneWest.id, pinCode: '110015', areaName: 'Kirti Nagar', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneWest.id, pinCode: '110026', areaName: 'Punjabi Bagh', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneWest.id, pinCode: '110027', areaName: 'Rajouri Garden', city: 'New Delhi', state: 'Delhi' },
    { zoneId: zoneWest.id, pinCode: '110058', areaName: 'Janakpuri', city: 'New Delhi', state: 'Delhi' },
  ];

  for (const area of areasData) {
    await prisma.area.create({ data: area });
  }

  console.log(`📍 Created ${areasData.length} Pin Code Areas.`);

  // 6. Create Delivery Agents
  const agent1 = await prisma.deliveryAgent.create({
    data: {
      userId: agentUser1.id,
      zoneId: zoneNorth.id,
      vehicleType: 'Motorcycle',
      vehicleNumber: 'DL 01 AB 1234',
      phone: '+91 9988776655',
      availability: 'AVAILABLE',
      currentLat: 28.7041,
      currentLng: 77.1025,
      maxCapacityKg: 40.0,
    },
  });

  const agent2 = await prisma.deliveryAgent.create({
    data: {
      userId: agentUser2.id,
      zoneId: zoneSouth.id,
      vehicleType: 'Electric Scooter',
      vehicleNumber: 'DL 03 XY 9876',
      phone: '+91 9988776656',
      availability: 'AVAILABLE',
      currentLat: 28.5355,
      currentLng: 77.2090,
      maxCapacityKg: 35.0,
    },
  });

  const agent3 = await prisma.deliveryAgent.create({
    data: {
      userId: agentUser3.id,
      zoneId: zoneEast.id,
      vehicleType: 'Delivery Van',
      vehicleNumber: 'DL 05 CD 4567',
      phone: '+91 9988776657',
      availability: 'BUSY',
      currentLat: 28.6280,
      currentLng: 77.2950,
      maxCapacityKg: 200.0,
    },
  });

  console.log('🛵 Delivery Agents created.');

  // 7. Create Configurable Rate Cards
  const rateCardIntraB2C = await prisma.rateCard.create({
    data: {
      name: 'Intra-Zone B2C Standard',
      zoneType: 'INTRA',
      orderType: 'B2C',
      baseRate: 50.0,
      baseWeightLimit: 0.5,
      perKgRate: 15.0,
      codSurchargePct: 2.0,
      minCodFee: 15.0,
    },
  });

  const rateCardIntraB2B = await prisma.rateCard.create({
    data: {
      name: 'Intra-Zone B2B Bulk',
      zoneType: 'INTRA',
      orderType: 'B2B',
      baseRate: 40.0,
      baseWeightLimit: 0.5,
      perKgRate: 10.0,
      codSurchargePct: 1.5,
      minCodFee: 10.0,
    },
  });

  const rateCardInterB2C = await prisma.rateCard.create({
    data: {
      name: 'Inter-Zone B2C Express',
      zoneType: 'INTER',
      orderType: 'B2C',
      baseRate: 80.0,
      baseWeightLimit: 0.5,
      perKgRate: 25.0,
      codSurchargePct: 2.5,
      minCodFee: 25.0,
    },
  });

  const rateCardInterB2B = await prisma.rateCard.create({
    data: {
      name: 'Inter-Zone B2B Commercial',
      zoneType: 'INTER',
      orderType: 'B2B',
      baseRate: 65.0,
      baseWeightLimit: 0.5,
      perKgRate: 18.0,
      codSurchargePct: 2.0,
      minCodFee: 20.0,
    },
  });

  console.log('💳 Configurable Rate Cards created.');

  // 8. Create Sample Demonstration Orders with Full Tracking Timelines
  // Order 1: Delivered B2C Intra-zone order
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-0001',
      customerId: customer1.id,
      createdById: customer1.id,
      pickupAddress: 'Shop 14, Inner Circle, Connaught Place',
      pickupPinCode: '110001',
      pickupZoneId: zoneNorth.id,
      dropAddress: 'Flat 402, Royal Apartments, Civil Lines',
      dropPinCode: '110054',
      dropZoneId: zoneNorth.id,
      lengthCm: 25.0,
      breadthCm: 15.0,
      heightCm: 10.0,
      actualWeightKg: 1.2,
      volumetricWeightKg: 0.75, // (25*15*10)/5000 = 0.75
      billableWeightKg: 1.2,    // max(1.2, 0.75)
      orderType: 'B2C',
      paymentType: 'PREPAID',
      rateCardId: rateCardIntraB2C.id,
      baseCharge: 50.0,
      weightCharge: 10.5,       // (1.2 - 0.5) * 15 = 10.5
      codSurcharge: 0.0,
      totalCharge: 60.5,
      status: 'DELIVERED',
      assignedAgentId: agent1.id,
      notes: 'Fragile electronics item',
    },
  });

  // Add immutable tracking history for Order 1
  const t1 = new Date(Date.now() - 3600 * 1000 * 5);
  const t2 = new Date(Date.now() - 3600 * 1000 * 4);
  const t3 = new Date(Date.now() - 3600 * 1000 * 3);
  const t4 = new Date(Date.now() - 3600 * 1000 * 2);
  const t5 = new Date(Date.now() - 3600 * 1000 * 1);

  await prisma.trackingHistory.createMany({
    data: [
      {
        orderId: order1.id,
        status: 'CREATED',
        actorId: customer1.id,
        actorName: 'Aarav Sharma',
        actorRole: 'CUSTOMER',
        note: 'Order placed by customer',
        location: 'Connaught Place, New Delhi',
        createdAt: t1,
      },
      {
        orderId: order1.id,
        status: 'ASSIGNED',
        actorId: admin.id,
        actorName: 'System Auto-Assigner',
        actorRole: 'SYSTEM',
        note: 'Auto-assigned to nearest delivery agent Rahul Verma (Zone North)',
        location: 'Central Dispatch Hub',
        createdAt: t2,
      },
      {
        orderId: order1.id,
        status: 'PICKED_UP',
        actorId: agentUser1.id,
        actorName: 'Rahul Verma',
        actorRole: 'AGENT',
        note: 'Package verified and picked up from pickup location',
        location: 'Shop 14, Connaught Place',
        createdAt: t3,
      },
      {
        orderId: order1.id,
        status: 'OUT_FOR_DELIVERY',
        actorId: agentUser1.id,
        actorName: 'Rahul Verma',
        actorRole: 'AGENT',
        note: 'Agent is on the way to delivery address',
        location: 'Civil Lines, Delhi',
        createdAt: t4,
      },
      {
        orderId: order1.id,
        status: 'DELIVERED',
        actorId: agentUser1.id,
        actorName: 'Rahul Verma',
        actorRole: 'AGENT',
        note: 'Delivered to recipient with digital signature confirmation',
        location: 'Flat 402, Civil Lines',
        createdAt: t5,
      },
    ],
  });

  // Order 2: In-Transit Inter-Zone COD B2C Order (Volumetric Weight Higher)
  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-0002',
      customerId: customer1.id,
      createdById: customer1.id,
      pickupAddress: 'B-24, Hauz Khas Village',
      pickupPinCode: '110016',
      pickupZoneId: zoneSouth.id,
      dropAddress: 'Tower 3, Mayur Vihar Phase 1',
      dropPinCode: '110091',
      dropZoneId: zoneEast.id,
      lengthCm: 40.0,
      breadthCm: 30.0,
      heightCm: 25.0,
      actualWeightKg: 2.0,
      volumetricWeightKg: 6.0,  // (40*30*25)/5000 = 6.0 kg (Volumetric higher!)
      billableWeightKg: 6.0,    // max(2.0, 6.0) = 6.0 kg
      orderType: 'B2C',
      paymentType: 'COD',
      rateCardId: rateCardInterB2C.id,
      baseCharge: 80.0,
      weightCharge: 137.5,      // (6.0 - 0.5) * 25 = 137.5
      codSurcharge: 25.0,       // 2.5% of 217.5 = 5.44, min fee 25.0 applies
      totalCharge: 242.5,
      status: 'OUT_FOR_DELIVERY',
      assignedAgentId: agent2.id,
      notes: 'Customer requested evening delivery',
    },
  });

  await prisma.trackingHistory.createMany({
    data: [
      {
        orderId: order2.id,
        status: 'CREATED',
        actorId: customer1.id,
        actorName: 'Aarav Sharma',
        actorRole: 'CUSTOMER',
        note: 'Order confirmed with COD payment option',
        location: 'Hauz Khas, New Delhi',
        createdAt: new Date(Date.now() - 3600 * 1000 * 3),
      },
      {
        orderId: order2.id,
        status: 'ASSIGNED',
        actorId: admin.id,
        actorName: 'System Auto-Assigner',
        actorRole: 'SYSTEM',
        note: 'Assigned to Agent Priya Singh',
        location: 'South Delhi Hub',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2.5),
      },
      {
        orderId: order2.id,
        status: 'PICKED_UP',
        actorId: agentUser2.id,
        actorName: 'Priya Singh',
        actorRole: 'AGENT',
        note: 'Package picked up in sound condition',
        location: 'Hauz Khas Village',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2),
      },
      {
        orderId: order2.id,
        status: 'IN_TRANSIT',
        actorId: agentUser2.id,
        actorName: 'Priya Singh',
        actorRole: 'AGENT',
        note: 'Transiting across zones via DND Flyway',
        location: 'South to East Corridor',
        createdAt: new Date(Date.now() - 3600 * 1000 * 1),
      },
      {
        orderId: order2.id,
        status: 'OUT_FOR_DELIVERY',
        actorId: agentUser2.id,
        actorName: 'Priya Singh',
        actorRole: 'AGENT',
        note: 'Approaching recipient destination for COD collection',
        location: 'Mayur Vihar Ph 1',
        createdAt: new Date(Date.now() - 1800 * 1000),
      },
    ],
  });

  // Order 3: Failed Delivery & Rescheduled Workflow Demonstration
  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-0003',
      customerId: customer1.id,
      createdById: customer1.id,
      pickupAddress: 'C-12, Laxmi Nagar Market',
      pickupPinCode: '110092',
      pickupZoneId: zoneEast.id,
      dropAddress: 'Plot 88, Janakpuri District Center',
      dropPinCode: '110058',
      dropZoneId: zoneWest.id,
      lengthCm: 20.0,
      breadthCm: 20.0,
      heightCm: 15.0,
      actualWeightKg: 1.5,
      volumetricWeightKg: 1.2,
      billableWeightKg: 1.5,
      orderType: 'B2C',
      paymentType: 'PREPAID',
      rateCardId: rateCardInterB2C.id,
      baseCharge: 80.0,
      weightCharge: 25.0,
      codSurcharge: 0.0,
      totalCharge: 105.0,
      status: 'FAILED',
      assignedAgentId: agent3.id,
      failureReason: 'Customer door locked / phone unreachable after 3 attempts',
      failureCount: 1,
      notes: 'Urgent medical supplies',
    },
  });

  await prisma.trackingHistory.createMany({
    data: [
      {
        orderId: order3.id,
        status: 'CREATED',
        actorId: customer1.id,
        actorName: 'Aarav Sharma',
        actorRole: 'CUSTOMER',
        note: 'Order placed',
        location: 'Laxmi Nagar',
        createdAt: new Date(Date.now() - 3600 * 1000 * 6),
      },
      {
        orderId: order3.id,
        status: 'ASSIGNED',
        actorId: admin.id,
        actorName: 'System Auto-Assigner',
        actorRole: 'SYSTEM',
        note: 'Assigned to Agent Vikram Malhotra',
        location: 'East Hub',
        createdAt: new Date(Date.now() - 3600 * 1000 * 5),
      },
      {
        orderId: order3.id,
        status: 'PICKED_UP',
        actorId: agentUser3.id,
        actorName: 'Vikram Malhotra',
        actorRole: 'AGENT',
        note: 'Package collected',
        location: 'Laxmi Nagar Market',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4),
      },
      {
        orderId: order3.id,
        status: 'OUT_FOR_DELIVERY',
        actorId: agentUser3.id,
        actorName: 'Vikram Malhotra',
        actorRole: 'AGENT',
        note: 'Out for delivery to Janakpuri',
        location: 'Janakpuri',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2),
      },
      {
        orderId: order3.id,
        status: 'FAILED',
        actorId: agentUser3.id,
        actorName: 'Vikram Malhotra',
        actorRole: 'AGENT',
        note: 'Delivery attempt failed: Customer door locked / phone unreachable',
        location: 'Janakpuri District Center',
        createdAt: new Date(Date.now() - 3600 * 1000 * 1),
      },
    ],
  });

  // Seed sample notification log
  await prisma.notification.create({
    data: {
      userId: customer1.id,
      orderId: order3.id,
      channel: 'EMAIL',
      recipient: customer1.email,
      subject: '⚠️ Action Required: Delivery Attempt Failed for ORD-2026-0003',
      body: 'Hi Aarav, our delivery agent attempted delivery for order ORD-2026-0003 but was unable to reach you. Please log in to reschedule your delivery.',
      status: 'SENT',
      sentAt: new Date(Date.now() - 3600 * 1000 * 1),
    },
  });

  console.log('📦 Sample Orders & Immutable Timelines seeded.');
  console.log('✨ Seed complete! Default Logins:');
  console.log('  Admin: admin@deliverytracker.com / Admin@123');
  console.log('  Customer: customer@gmail.com / Customer@123');
  console.log('  Agent: agent.rahul@deliverytracker.com / Agent@123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
