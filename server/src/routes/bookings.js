import { Router } from 'express';
import { cancelBooking, createBooking, lookupBooking, uploadProof } from '../controllers/bookingsController.js';
import { validate } from '../middleware/validate.js';
import { receiveImage } from '../middleware/upload.js';
import { createBookingLimiter, lookupLimiter, proofLimiter } from '../middleware/rateLimits.js';
import { createBookingSchema, lookupSchema, proofSchema } from '../validators/bookingValidators.js';

const router = Router();

// The booking code comes from the URL, the rest from the body; validate them together.
const withRef = (req) => ({ ...req.body, ref: req.params.ref });

router.post('/', createBookingLimiter, validate(createBookingSchema), createBooking);
router.post('/lookup', lookupLimiter, validate(lookupSchema), lookupBooking);

// Order matters: rate limit first, so a flood is turned away before any file is read into memory.
router.post('/:ref/proof', proofLimiter, receiveImage, validate(proofSchema, withRef), uploadProof);
router.post('/:ref/cancel', lookupLimiter, validate(lookupSchema, withRef), cancelBooking);

export default router;
