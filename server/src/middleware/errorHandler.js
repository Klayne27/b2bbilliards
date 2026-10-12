import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

// Express recognises an error handler by its four arguments, so keep `next`.
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }

  // Errors raised by Express itself (bad JSON, body too large) carry a 4xx status.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: { code: 'BAD_REQUEST', message: 'Invalid request' } });
  }

  console.error(err);
  const message = env.NODE_ENV === 'production' ? 'Something went wrong' : err.message;
  res.status(500).json({ error: { code: 'INTERNAL', message } });
}
