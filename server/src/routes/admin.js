import { Router } from 'express';
import { login, logout, me } from '../controllers/adminAuthController.js';
import { createSessionMiddleware } from '../config/session.js';
import { checkOrigin, noStore, requireAdmin } from '../middleware/requireAdmin.js';
import { loginLimiter } from '../middleware/rateLimits.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../validators/adminValidators.js';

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

  return router;
}
