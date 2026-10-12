import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

// Blocks the request unless it carries a logged-in session.
export function requireAdmin(req, res, next) {
  if (!req.session?.adminId) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'Please log in.'));
  }
  next();
}

// Defence against cross-site request forgery, on top of the SameSite cookie:
// any request that changes something must come from our own site. Browsers always send
// the Origin header on such requests, and a page on another site cannot fake it.
export function checkOrigin(req, res, next) {
  const readOnly = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
  if (readOnly || req.get('origin') === env.CLIENT_ORIGIN) return next();

  next(new AppError(403, 'BAD_ORIGIN', 'This request did not come from the website.'));
}

// Admin responses can contain customer data; never let a browser or proxy cache them.
export function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}
