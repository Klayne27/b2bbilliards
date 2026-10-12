import { Booking } from '../models/Booking.js';
import { getSettings } from './settingsService.js';
import { releaseExpired } from './sweepService.js';
import { slotKey } from '../lib/slots.js';
import { addDays, manilaDateKey, manilaHour, slotStart } from '../lib/time.js';

// Whether the hall is open at `now`, and when that next changes. Pure, so it is unit-tested.
export function openState(settings, now = new Date()) {
  const today = manilaDateKey(now);
  const hour = manilaHour(now);
  const closedToday = settings.closedDates.includes(today);

  if (!closedToday && hour >= settings.openHour && hour < settings.closeHour) {
    return { isOpen: true, closesAt: slotStart(today, settings.closeHour), opensAt: null };
  }

  // Closed. It opens later today if it is still before opening time on a normal day;
  // otherwise on the next day that is not a closed date.
  let date = !closedToday && hour < settings.openHour ? today : addDays(today, 1);
  for (let i = 0; i < 100 && settings.closedDates.includes(date); i++) date = addDays(date, 1);

  return { isOpen: false, closesAt: null, opensAt: slotStart(date, settings.openHour) };
}

// The live line on the home page: "Open now, 2 of 3 tables free".
// A table counts as in use if any booking, walk-in, or block holds the current hour on it.
// Only counts are returned, never who is playing.
export async function getStatus(now = new Date()) {
  const settings = await getSettings();
  const state = openState(settings, now);
  const status = { ...state, totalTables: settings.tableCount, freeTables: null };
  if (!state.isOpen) return status;

  await releaseExpired(now);

  const hourStart = slotStart(manilaDateKey(now), manilaHour(now));
  const keys = Array.from({ length: settings.tableCount }, (_, i) => slotKey(i + 1, hourStart));
  const tablesInUse = await Booking.distinct('tableNo', { slotKeys: { $in: keys } });

  return { ...status, freeTables: settings.tableCount - tablesInUse.length };
}
