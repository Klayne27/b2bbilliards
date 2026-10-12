import { Booking } from '../models/Booking.js';
import { getSettings } from './settingsService.js';
import { releaseExpired } from './sweepService.js';
import { slotKey } from '../lib/slots.js';
import { addDays, manilaDateKey, MINUTE_MS, slotStart } from '../lib/time.js';
import { AppError } from '../lib/errors.js';

// Per hour, per table: "free", "taken", or "unavailable" (already past, or too soon to book online).
// Carries no customer data, so it is safe to serve publicly.
export async function getAvailability(date, now = new Date()) {
  const settings = await getSettings();
  const today = manilaDateKey(now);

  if (date < today || date > addDays(today, settings.maxAdvanceDays)) {
    throw new AppError(400, 'DATE_OUT_OF_RANGE', `Pick a date from today up to ${settings.maxAdvanceDays} days ahead.`);
  }

  const base = { date, tableCount: settings.tableCount };
  if (settings.closedDates.includes(date)) {
    return { ...base, closed: true, slots: [] };
  }

  await releaseExpired(now);

  const tableNos = Array.from({ length: settings.tableCount }, (_, i) => i + 1);
  const hours = [];
  for (let hour = settings.openHour; hour < settings.closeHour; hour++) hours.push(hour);

  const allKeys = hours.flatMap((hour) => tableNos.map((tableNo) => slotKey(tableNo, slotStart(date, hour))));
  const holders = await Booking.find({ slotKeys: { $in: allKeys } }, { slotKeys: 1 }).lean();
  const taken = new Set(holders.flatMap((booking) => booking.slotKeys));

  const earliestStart = now.getTime() + settings.minLeadMinutes * MINUTE_MS;

  const slots = hours.map((hour) => {
    const start = slotStart(date, hour);
    const tooSoon = start.getTime() < earliestStart;

    return {
      hour,
      startAt: start,
      tables: tableNos.map((tableNo) => {
        if (tooSoon) return 'unavailable';
        return taken.has(slotKey(tableNo, start)) ? 'taken' : 'free';
      }),
    };
  });

  return { ...base, closed: false, slots };
}
