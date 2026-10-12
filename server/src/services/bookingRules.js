import { AppError } from '../lib/errors.js';
import { addDays, HOUR_MS, manilaDateKey, MINUTE_MS, slotStart } from '../lib/time.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The rules from BLUEPRINT.md section 5.1 for a booking made by a customer.
// Pure: no database, so every rule is unit-tested. Throws an AppError naming the broken rule.
export function checkOnlineBookingRules({ date, tableNo, startHour, hours }, settings, now = new Date()) {
  if (tableNo < 1 || tableNo > settings.tableCount) {
    throw new AppError(400, 'INVALID_TABLE', 'That table does not exist.');
  }

  if (hours < 1 || hours > settings.maxHoursPerBooking) {
    throw new AppError(400, 'TOO_MANY_HOURS', `You can book up to ${plural(settings.maxHoursPerBooking, 'hour')} at a time.`);
  }

  if (startHour < settings.openHour || startHour + hours > settings.closeHour) {
    throw new AppError(400, 'OUTSIDE_HOURS', 'That time is outside our opening hours.');
  }

  if (settings.closedDates.includes(date)) {
    throw new AppError(400, 'CLOSED_DATE', 'We are closed on that date.');
  }

  if (date > addDays(manilaDateKey(now), settings.maxAdvanceDays)) {
    throw new AppError(400, 'TOO_FAR_AHEAD', `You can book up to ${plural(settings.maxAdvanceDays, 'day')} ahead.`);
  }

  // Also covers dates and hours that are already in the past.
  const earliestStart = now.getTime() + settings.minLeadMinutes * MINUTE_MS;
  if (slotStart(date, startHour).getTime() < earliestStart) {
    throw new AppError(
      400,
      'TOO_SOON',
      `Online bookings must start at least ${plural(settings.minLeadMinutes, 'minute')} from now. For anything sooner, walk in or call us.`,
    );
  }
}

// Whether the customer may cancel this booking themselves right now, and whether a refund would be owed.
// - Not yet paid: always, no refund involved.
// - Paid (waiting for review, or confirmed): only up to cancelCutoffHours before the start; refund due.
// - Anything else (finished, already cancelled, expired...): no.
export function customerCancelCheck(booking, settings, now = new Date()) {
  if (booking.status === 'pending_payment') {
    return { allowed: true, refundDue: false };
  }

  if (booking.status === 'payment_review' || booking.status === 'confirmed') {
    const deadline = new Date(booking.startAt).getTime() - settings.cancelCutoffHours * HOUR_MS;
    return now.getTime() <= deadline ? { allowed: true, refundDue: true } : { allowed: false, code: 'CANCEL_TOO_LATE' };
  }

  return { allowed: false, code: 'CANNOT_CANCEL' };
}

// Rules for a walk-in or block added by the owner. He is trusted with more than a customer:
// no lead time, no hour limit, no advance limit, closed dates allowed. What still applies:
// the table must exist, the time must be inside opening hours, and it must not be over already
// (the current hour is fine, because a walk-in usually starts "now").
export function checkAdminBookingRules({ date, tableNo, startHour, hours }, settings, now = new Date()) {
  if (tableNo < 1 || tableNo > settings.tableCount) {
    throw new AppError(400, 'INVALID_TABLE', 'That table does not exist.');
  }

  if (hours < 1 || startHour < settings.openHour || startHour + hours > settings.closeHour) {
    throw new AppError(400, 'OUTSIDE_HOURS', 'That time is outside opening hours.');
  }

  if (slotStart(date, startHour + hours).getTime() <= now.getTime()) {
    throw new AppError(400, 'IN_THE_PAST', 'That time has already passed.');
  }
}

// A no-show can be recorded once the grace period after the start time has passed.
export function noShowAllowedFrom(booking, settings) {
  return new Date(new Date(booking.startAt).getTime() + settings.noShowGraceMinutes * MINUTE_MS);
}

// When the owner ends a booking early, it is cut back to the end of the hour in progress
// (never to less than one hour). Returns the new end time and hour count.
export function earlyCompletion(booking, now = new Date()) {
  const start = new Date(booking.startAt).getTime();
  const elapsedHours = Math.ceil((now.getTime() - start) / HOUR_MS);
  const hours = Math.min(booking.hours, Math.max(1, elapsedHours));
  return { hours, endAt: new Date(start + hours * HOUR_MS) };
}
