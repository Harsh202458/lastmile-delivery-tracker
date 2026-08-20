import { Router } from 'express';
import { ZoneController } from './zone.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

// Public / Authenticated read
router.get('/', ZoneController.listZones);
router.get('/areas', ZoneController.listAreas);
router.get('/:id', ZoneController.getZoneById);

// Admin-only management
router.post('/', authenticate, requireRole('ADMIN'), ZoneController.createZone);
router.put('/:id', authenticate, requireRole('ADMIN'), ZoneController.updateZone);
router.delete('/:id', authenticate, requireRole('ADMIN'), ZoneController.deleteZone);

router.post('/areas', authenticate, requireRole('ADMIN'), ZoneController.createArea);
router.delete('/areas/:id', authenticate, requireRole('ADMIN'), ZoneController.deleteArea);

export default router;
