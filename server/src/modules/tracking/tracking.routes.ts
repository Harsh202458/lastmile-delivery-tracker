import { Router } from 'express';
import { TrackingController } from './tracking.controller';

const router = Router();

// Public route for customer or recipient to track shipment
router.get('/:orderNumber', TrackingController.trackByOrderNumber);
router.get('/order-id/:orderId', TrackingController.getOrderTrackingHistory);

export default router;
