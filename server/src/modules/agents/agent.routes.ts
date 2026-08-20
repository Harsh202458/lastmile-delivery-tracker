import { Router } from 'express';
import { AgentController } from './agent.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

// Agent self-service
router.get('/my-orders', authenticate, requireRole('AGENT'), AgentController.getMyOrders);

// Admin & Shared
router.get('/', authenticate, requireRole('ADMIN'), AgentController.listAgents);
router.post('/', authenticate, requireRole('ADMIN'), AgentController.createAgent);
router.put('/:id/availability', authenticate, requireRole('ADMIN', 'AGENT'), AgentController.updateAvailability);
router.put('/:id/location', authenticate, requireRole('AGENT'), AgentController.updateLocation);

export default router;
