import { rateLimit } from 'express-rate-limit';

// Limits are per IP address, which is why TRUST_PROXY must be right in production (see README).
function limiter({ windowMinutes, max, message, ...options }) {
  return rateLimit({
    ...options,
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

// Slows down password guessing: 5 wrong attempts per 15 minutes per IP.
// Successful logins are not counted, so the owner is never locked out by his own normal use.
export const loginLimiter = limiter({
  windowMinutes: 15,
  max: 5,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please wait 15 minutes and try again.',
});

// Each upload costs memory and a Cloudinary call, so keep them scarce.
export const proofLimiter = limiter({
  windowMinutes: 10,
  max: 10,
  message: 'Too many uploads. Please wait a few minutes and try again.',
});

// Stops guessing of booking codes.
export const lookupLimiter = limiter({
  windowMinutes: 10,
  max: 30,
  message: 'Too many lookups. Please wait a few minutes and try again.',
});
