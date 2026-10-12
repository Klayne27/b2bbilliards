import { slotStart } from './time.js';

// One key per table per hour, e.g. "2|2026-10-17T11:00:00.000Z".
// The unique index on bookings.slotKeys makes it impossible for two bookings to hold the same key.
export function slotKey(tableNo, start) {
  return `${tableNo}|${start.toISOString()}`;
}

// Keys for `hours` consecutive hours on one table, starting at `startHour` Manila time.
export function buildSlotKeys(tableNo, dateKey, startHour, hours) {
  const keys = [];
  for (let i = 0; i < hours; i++) {
    keys.push(slotKey(tableNo, slotStart(dateKey, startHour + i)));
  }
  return keys;
}
