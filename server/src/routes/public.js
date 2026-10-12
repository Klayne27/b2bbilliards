import { Router } from 'express';
import { getAvailabilityForDate, getConfig, getLiveStatus } from '../controllers/publicController.js';
import { validate } from '../middleware/validate.js';
import { availabilityQuerySchema } from '../validators/bookingValidators.js';

const router = Router();

router.get('/config', getConfig);
router.get('/status', getLiveStatus);
router.get('/availability', validate(availabilityQuerySchema, 'query'), getAvailabilityForDate);

export default router;
