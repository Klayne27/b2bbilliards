import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import healthRoutes from './routes/health.js';
import publicRoutes from './routes/public.js';
import bookingRoutes from './routes/bookings.js';
import { createAdminRouter } from './routes/admin.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // Requests arrive through Netlify's and Render's proxies; this makes req.ip the real client.
  app.set('trust proxy', env.TRUST_PROXY);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));

  app.use('/api', healthRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/admin', createAdminRouter());

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
