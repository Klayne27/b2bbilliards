import { Router } from 'express';
import { getAvailabilityForDate, getConfig } from '../controllers/publicController.js';
import { validate } from '../middleware/validate.js';
import { availabilityQuerySchema } from '../validators/bookingValidators.js';

const router = Router();

router.get('/config', getConfig);
router.get('/availability', validate(availabilityQuerySchema, 'query'), getAvailabilityForDate);

export default router;
