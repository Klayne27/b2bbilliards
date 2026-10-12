import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';
import { startKeepWarm } from './lib/keepWarm.js';
import { verifyBookingIndexes } from './lib/verifyIndexes.js';
import { startSweepTimer } from './services/sweepService.js';

let dbReady = false;

try {
  await connectDb();
  // Never take bookings without the double-booking guard in place.
  await verifyBookingIndexes();
  dbReady = true;
  console.log('MongoDB connected, booking indexes verified');
} catch (err) {
  console.error('Database start-up failed:', err.message);
  // In development the server still starts so /api/health can report the problem.
  if (env.NODE_ENV === 'production') process.exit(1);
}

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

if (dbReady) startSweepTimer();
startKeepWarm(env.KEEP_WARM_URL);
