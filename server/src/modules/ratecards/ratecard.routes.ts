import { Router } from 'express';
import { RateCardController } from './ratecard.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', RateCardController.listRateCards);
router.get('/:id', RateCardController.getRateCardById);

router.post('/', authenticate, requireRole('ADMIN'), RateCardController.createRateCard);
router.put('/:id', authenticate, requireRole('ADMIN'), RateCardController.updateRateCard);
router.delete('/:id', authenticate, requireRole('ADMIN'), RateCardController.deleteRateCard);

export default router;
