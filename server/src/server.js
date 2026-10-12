import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';
import { startKeepWarm } from './lib/keepWarm.js';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

try {
  await connectDb();
  console.log('MongoDB connected');
} catch (err) {
  console.error('MongoDB connection failed:', err.message);
  // In development the server stays up so /api/health can report the problem.
  if (env.NODE_ENV === 'production') process.exit(1);
}

startKeepWarm(env.KEEP_WARM_URL);
