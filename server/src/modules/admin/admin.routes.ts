import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', AdminController.getDashboardStats);
router.get('/notifications', AdminController.getNotificationLogs);
router.get('/customers', AdminController.listCustomers);

export default router;
