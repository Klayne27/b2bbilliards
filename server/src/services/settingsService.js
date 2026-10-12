import { Settings } from '../models/Settings.js';
import { Booking } from '../models/Booking.js';
import { HOUR_MS } from '../lib/time.js';
import { AppError } from '../lib/errors.js';

// Returns the single settings document, creating it with defaults the first time.
export async function getSettings() {
  const existing = await Settings.findOne({ key: 'main' }).lean();
  if (existing) return existing;

  return Settings.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  ).lean();
}

// What any visitor may see. Listed field by field so new settings are private until added here.
export function toPublicConfig(settings) {
  return {
    hallName: settings.hallName,
    contactMobile: settings.contactMobile,
    tableCount: settings.tableCount,
    ratePerHour: settings.ratePerHour,
    openHour: settings.openHour,
    closeHour: settings.closeHour,
    closedDates: settings.closedDates,
    depositPercent: settings.depositPercent,
    holdMinutes: settings.holdMinutes,
    maxHoursPerBooking: settings.maxHoursPerBooking,
    minLeadMinutes: settings.minLeadMinutes,
    maxAdvanceDays: settings.maxAdvanceDays,
    cancelCutoffHours: settings.cancelCutoffHours,
    noShowGraceMinutes: settings.noShowGraceMinutes,
    gcashName: settings.gcashName,
    gcashNumber: settings.gcashNumber,
    gcashQrUrl: settings.gcashQrUrl,
  };
}

// The Manila hour at which a UTC instant falls. An end time at midnight counts as 24, not 0.
function manilaHourOf(date, isEnd = false) {
  const hour = new Date(date.getTime() + 8 * HOUR_MS).getUTCHours();
  return isEnd && hour === 0 ? 24 : hour;
}

// Whether a booking would no longer fit: on a table being removed, or outside the new hours.
// Pure, so it is unit-tested.
export function isStranded(booking, { tableCount, openHour, closeHour }) {
  return (
    booking.tableNo > tableCount ||
    manilaHourOf(booking.startAt) < openHour ||
    manilaHourOf(booking.endAt, true) > closeHour
  );
}

// Saves the Settings page. `changes` has already been validated and range-checked.
// New values apply to bookings made from now on. Existing bookings are never touched: each
// one carries its own copy of the rate and amounts from the moment it was made.
export async function updateSettings(changes, now = new Date()) {
  // Because existing bookings are left alone, refuse a change that would strand upcoming ones
  // (they would vanish from the timeline while still holding their table).
  const upcoming = await Booking.find(
    { status: { $in: ['pending_payment', 'payment_review', 'confirmed'] }, endAt: { $gt: now } },
    { tableNo: 1, startAt: 1, endAt: 1 },
  ).lean();
  const stranded = upcoming.filter((booking) => isStranded(booking, changes)).length;

  if (stranded > 0) {
    const [verb, them] = stranded === 1 ? ['booking falls', 'it'] : ['bookings fall', 'them'];
    throw new AppError(
      409,
      'SETTINGS_CONFLICT',
      `${stranded} upcoming ${verb} outside the new tables or hours. Cancel or finish ${them} first, then save again.`,
    );
  }

  return Settings.findOneAndUpdate({ key: 'main' }, { $set: changes }, { upsert: true, returnDocument: 'after' }).lean();
}
