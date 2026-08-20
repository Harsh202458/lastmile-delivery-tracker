import { Router } from 'express';
import { OrderController } from './order.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

// Pricing Calculation Preview (Any authenticated user)
router.post('/calculate', authenticate, OrderController.calculatePrice);

// Create Order (Customer or Admin)
router.post('/', authenticate, requireRole('CUSTOMER', 'ADMIN'), OrderController.createOrder);

// List Orders
router.get('/', authenticate, OrderController.listOrders);

// Get Order Details
router.get('/:id', authenticate, OrderController.getOrderById);

// Agent / Admin: Update Status (Forward lifecycle)
router.patch('/:id/status', authenticate, requireRole('AGENT', 'ADMIN'), OrderController.updateOrderStatus);

// Admin: Override Status (Any state with audit log)
router.patch('/:id/override-status', authenticate, requireRole('ADMIN'), OrderController.adminOverrideStatus);

// Admin: Assign Agent (Manual or Auto)
router.post('/:id/assign', authenticate, requireRole('ADMIN'), OrderController.assignAgent);

export default router;
