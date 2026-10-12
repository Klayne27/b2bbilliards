import { AppError } from '../lib/errors.js';
import { addDays, manilaDateKey, MINUTE_MS, slotStart } from '../lib/time.js';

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
