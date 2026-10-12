import { Booking } from '../models/Booking.js';
import { getSettings } from './settingsService.js';
import { releaseExpired } from './sweepService.js';
import { customerCancelCheck } from './bookingRules.js';
import { AppError } from '../lib/errors.js';

const MESSAGES = {
  CANCEL_TOO_LATE: 'It is too close to your start time to cancel online. Please call us.',
  CANNOT_CANCEL: 'This booking can no longer be cancelled.',
};

// Cancels a booking on the customer's request, if the policy in BLUEPRINT.md section 5.6 allows it.
// A refund is marked as "due" when money may have been sent; the owner sends it by hand in GCash.
export async function cancelByCustomer({ ref, mobile }, now = new Date()) {
  await releaseExpired(now);

  const booking = await Booking.findOne({ ref }).lean();
  if (!booking || booking.mobile !== mobile) {
    throw new AppError(404, 'BOOKING_NOT_FOUND', 'We could not find a booking with that code and mobile number.');
  }

  const settings = await getSettings();
  const check = customerCancelCheck(booking, settings, now);
  if (!check.allowed) throw new AppError(409, check.code, MESSAGES[check.code]);

  // The status we just read is part of the filter. If the owner approved, rejected, or
  // cancelled it in the last moment, nothing matches and we do not overwrite his action.
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: booking.status },
    {
      $set: { status: 'cancelled', cancelledBy: 'customer', refundStatus: check.refundDue ? 'due' : 'none' },
      $unset: { slotKeys: '', holdExpiresAt: '' },
    },
    { returnDocument: 'after' },
  ).lean();

  if (!updated) {
    throw new AppError(409, 'BOOKING_CHANGED', 'This booking was just updated. Please refresh and try again.');
  }

  return updated;
}
