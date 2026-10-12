import { Router } from 'express';
import { createBooking, lookupBooking } from '../controllers/bookingsController.js';
import { validate } from '../middleware/validate.js';
import { createBookingLimiter, lookupLimiter } from '../middleware/rateLimits.js';
import { createBookingSchema, lookupSchema } from '../validators/bookingValidators.js';

const router = Router();

router.post('/', createBookingLimiter, validate(createBookingSchema), createBooking);
router.post('/lookup', lookupLimiter, validate(lookupSchema), lookupBooking);

export default router;
