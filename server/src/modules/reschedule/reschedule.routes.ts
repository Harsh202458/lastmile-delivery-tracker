import { Router } from 'express';
import { RescheduleController } from './reschedule.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

// Customer submits reschedule request
router.post('/', authenticate, requireRole('CUSTOMER', 'ADMIN'), RescheduleController.requestReschedule);

// Admin views all reschedule requests
router.get('/', authenticate, requireRole('ADMIN'), RescheduleController.listReschedules);

export default router;
