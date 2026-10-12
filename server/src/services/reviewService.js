import { Booking } from '../models/Booking.js';
import { releaseExpired } from './sweepService.js';
import { toAdminView } from './adminBookingService.js';
import { AppError } from '../lib/errors.js';

// Payment review: the ONLY place a customer booking becomes "confirmed".
// It runs only when the logged-in owner presses Approve, after checking his own GCash.
// Nothing the customer does (uploading, reloading, calling the API) can reach this code.

// Applies an update only if the booking is still waiting for review. If two taps arrive
// together, or the customer cancelled a second ago, the second one changes nothing.
async function decide(id, update, now) {
  await releaseExpired(now);

  const updated = await Booking.findOneAndUpdate({ _id: id, status: 'payment_review' }, update, {
    returnDocument: 'after',
  }).lean();
  if (updated) return toAdminView(updated);

  const exists = await Booking.exists({ _id: id });
  if (!exists) throw new AppError(404, 'BOOKING_NOT_FOUND', 'That booking does not exist.');
  throw new AppError(409, 'NOT_IN_REVIEW', 'This booking is no longer waiting for review. Refresh to see its current state.');
}

export function approvePayment(id, now = new Date()) {
  return decide(id, { $set: { status: 'confirmed', 'payment.reviewedAt': now } }, now);
}

// Rejecting releases the table for other customers. The reason is shown to the customer.
export function rejectPayment(id, reason, now = new Date()) {
  return decide(
    id,
    {
      $set: { status: 'rejected', 'payment.reviewedAt': now, 'payment.rejectReason': reason },
      $unset: { slotKeys: '' },
    },
    now,
  );
}
