import { Router } from 'express';
import { login, logout, me } from '../controllers/adminAuthController.js';
import { approve, detail, list, reject, summary } from '../controllers/adminBookingsController.js';
import { createSessionMiddleware } from '../config/session.js';
import { checkOrigin, noStore, requireAdmin } from '../middleware/requireAdmin.js';
import { loginLimiter } from '../middleware/rateLimits.js';
import { validate } from '../middleware/validate.js';
import { bookingIdSchema, listBookingsSchema, loginSchema, rejectSchema } from '../validators/adminValidators.js';

// The booking id comes from the URL, any other fields from the body; validate them together.
const withId = (req) => ({ ...req.body, id: req.params.id });

// A function, not a ready-made router, because the session store needs the database
// connection, which exists only after server.js has connected.
export function createAdminRouter() {
  const router = Router();

  // Applies to every admin route, in this order.
  router.use(noStore);
  router.use(checkOrigin);
  router.use(createSessionMiddleware());

  router.post('/login', loginLimiter, validate(loginSchema), login);

  // Everything below this line needs a logged-in session.
  router.use(requireAdmin);

  router.post('/logout', logout);
  router.get('/me', me);

  router.get('/summary', summary);
  router.get('/bookings', validate(listBookingsSchema, 'query'), list);
  router.get('/bookings/:id', validate(bookingIdSchema, withId), detail);

  // Payment review. Approval is always this manual step by the logged-in owner.
  router.post('/bookings/:id/approve', validate(bookingIdSchema, withId), approve);
  router.post('/bookings/:id/reject', validate(rejectSchema, withId), reject);

  return router;
}
