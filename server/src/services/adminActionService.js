import { Booking } from '../models/Booking.js';
import { getSettings } from './settingsService.js';
import { insertBooking } from './bookingService.js';
import { toAdminView } from './adminBookingService.js';
import { releaseExpired } from './sweepService.js';
import { checkAdminBookingRules, earlyCompletion, noShowAllowedFrom } from './bookingRules.js';
import { buildSlotKeys } from '../lib/slots.js';
import { slotStart } from '../lib/time.js';
import { AppError } from '../lib/errors.js';

// Everything the owner does to a booking by hand, apart from payment review (reviewService.js).
// Every change follows the same pattern: one update whose filter states what the booking must
// look like right now. If it has changed meanwhile, nothing matches and nothing is overwritten.

const HOLDING = ['pending_payment', 'payment_review', 'confirmed'];

// Runs a conditional update. When nothing matched, works out whether the booking is missing
// or just in the wrong state, and reports that with the given code and message.
async function change(id, filter, update, conflict) {
  const updated = await Booking.findOneAndUpdate({ _id: id, ...filter }, update, { returnDocument: 'after' }).lean();
  if (updated) return toAdminView(updated);

  const exists = await Booking.exists({ _id: id });
  if (!exists) throw new AppError(404, 'BOOKING_NOT_FOUND', 'That booking does not exist.');
  throw new AppError(409, conflict.code, conflict.message);
}

async function load(id) {
  const booking = await Booking.findById(id).lean();
  if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'That booking does not exist.');
  return booking;
}

// A walk-in (playing now or soon, paying at the hall) or a block (table unavailable).
// It goes through the same insert, and so the same unique index, as a customer booking:
// the owner cannot double-book a table either.
export async function createByAdmin({ type, date, tableNo, startHour, hours, name, mobile, note }, now = new Date()) {
  const settings = await getSettings();
  checkAdminBookingRules({ date, tableNo, startHour, hours }, settings, now);
  await releaseExpired(now);

  const isWalkin = type === 'walkin';
  const total = isWalkin ? settings.ratePerHour * hours : 0;

  try {
    const booking = await insertBooking({
      type,
      status: 'confirmed',
      tableNo,
      startAt: slotStart(date, startHour),
      endAt: slotStart(date, startHour + hours),
      hours,
      slotKeys: buildSlotKeys(tableNo, date, startHour, hours),
      customerName: isWalkin ? name : undefined,
      mobile: isWalkin ? mobile : undefined,
      note,
      ratePerHour: settings.ratePerHour,
      totalAmount: total,
      amountDue: total, // collected at the hall; not tracked by the site
    });
    return toAdminView(booking);
  } catch (err) {
    if (err.code === 'SLOT_TAKEN') {
      throw new AppError(409, 'SLOT_TAKEN', 'That table is already taken for part of that time.');
    }
    throw err;
  }
}

// Cancels a booking that still holds its table and releases it. The owner says whether a
// refund is owed; if so it shows in the refunds list until he marks it as sent.
export async function cancelByAdmin(id, refundDue, now = new Date()) {
  await releaseExpired(now);
  return change(
    id,
    { status: { $in: HOLDING } },
    {
      $set: { status: 'cancelled', cancelledBy: 'admin', refundStatus: refundDue ? 'due' : 'none' },
      $unset: { slotKeys: '', holdExpiresAt: '' },
    },
    { code: 'CANNOT_CANCEL', message: 'This booking is already finished or cancelled.' },
  );
}

// The customer did not turn up. Allowed only after the grace period; the table is released
// and the payment is kept (no refund is created).
export async function markNoShow(id, now = new Date()) {
  await releaseExpired(now);
  const [booking, settings] = await Promise.all([load(id), getSettings()]);

  if (booking.type === 'block') {
    throw new AppError(409, 'NOT_A_CUSTOMER_BOOKING', 'A block cannot be a no-show. Cancel it instead.');
  }
  if (now < noShowAllowedFrom(booking, settings)) {
    throw new AppError(409, 'TOO_EARLY', `A no-show can be recorded ${settings.noShowGraceMinutes} minutes after the start time.`);
  }

  return change(
    id,
    { status: { $in: ['confirmed', 'completed'] } },
    { $set: { status: 'no_show' }, $unset: { slotKeys: '' } },
    { code: 'CANNOT_NO_SHOW', message: 'Only a confirmed booking can be marked as a no-show.' },
  );
}

// The players have finished. If that is before the booked end, the booking is cut back to the
// hour in progress and the remaining hours are released for other customers.
export async function markComplete(id, now = new Date()) {
  await releaseExpired(now);
  const booking = await load(id);

  if (booking.status === 'confirmed' && now < booking.startAt) {
    throw new AppError(409, 'NOT_STARTED', 'This booking has not started yet. Cancel it instead.');
  }

  const { hours, endAt } = earlyCompletion(booking, now);

  // Keep the slot keys for the hours actually used and drop the rest, which frees those hours.
  // A confirmed booking always has at least one key; the guard exists because an empty array
  // must never be stored (see the note on slotKeys in models/Booking.js).
  const usedKeys = (booking.slotKeys ?? []).slice(0, hours);
  const slotUpdate = usedKeys.length > 0 ? { $set: { slotKeys: usedKeys } } : { $unset: { slotKeys: '' } };

  return change(
    id,
    { status: 'confirmed' },
    { ...slotUpdate, $set: { status: 'completed', hours, endAt, ...slotUpdate.$set } },
    { code: 'CANNOT_COMPLETE', message: 'Only a confirmed booking can be completed.' },
  );
}

// The owner has sent the refund in GCash.
export function markRefunded(id) {
  return change(
    id,
    { refundStatus: 'due' },
    { $set: { refundStatus: 'done' } },
    { code: 'NO_REFUND_DUE', message: 'No refund is owed on this booking.' },
  );
}
