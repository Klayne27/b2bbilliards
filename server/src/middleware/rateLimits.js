import { rateLimit } from 'express-rate-limit';

// Limits are per IP address, which is why TRUST_PROXY must be right in production (see README).
function limiter({ windowMinutes, max, message }) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ error: { code: 'RATE_LIMITED', message } });
    },
  });
}

// Stops one person from holding lots of slots without paying.
export const createBookingLimiter = limiter({
  windowMinutes: 10,
  max: 10,
  message: 'Too many booking attempts. Please wait a few minutes and try again.',
});

// Stops guessing of booking codes.
export const lookupLimiter = limiter({
  windowMinutes: 10,
  max: 30,
  message: 'Too many lookups. Please wait a few minutes and try again.',
});
