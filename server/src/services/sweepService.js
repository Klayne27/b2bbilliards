import { Booking } from '../models/Booking.js';

const SWEEP_INTERVAL_MS = 60 * 1000;

// Called before every availability read and booking insert, and on a timer.
// Because it runs at the start of those requests, expiry is correct even if the
// server was asleep when a hold ran out.
export async function releaseExpired(now = new Date()) {
  // Unpaid holds that ran out: free the slots. One atomic update per booking,
  // so status and slotKeys can never disagree.
  await Booking.updateMany(
    { status: 'pending_payment', holdExpiresAt: { $lt: now } },
    { $set: { status: 'expired' }, $unset: { slotKeys: '', holdExpiresAt: '' } },
  );

  // Confirmed bookings whose time has passed.
  await Booking.updateMany({ status: 'confirmed', endAt: { $lt: now } }, { $set: { status: 'completed' } });
}

export function startSweepTimer() {
  const timer = setInterval(() => {
    releaseExpired().catch((err) => console.error('Expiry sweep failed:', err.message));
  }, SWEEP_INTERVAL_MS);

  timer.unref();
}
