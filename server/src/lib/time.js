// The only place that knows about Asia/Manila. Everything else passes UTC Dates around.
//
// Manila is UTC+8 all year (the Philippines has no daylight saving time), so the
// conversion is a fixed offset. That keeps this file dependency-free and easy to test.
// A "date key" is a Manila calendar date written as "YYYY-MM-DD".

export const HOUR_MS = 60 * 60 * 1000;
export const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MANILA_OFFSET_MS = 8 * HOUR_MS;

export function isValidDateKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = new Date(`${key}T00:00:00Z`);
  // Rejects impossible dates such as 2026-02-30, which Date would roll over to March.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === key;
}

// The UTC instant when `hour` o'clock starts on that Manila date.
// hour may be 24, meaning midnight at the end of the day.
export function slotStart(dateKey, hour) {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) - MANILA_OFFSET_MS + hour * HOUR_MS);
}

// The Manila calendar date of a UTC instant.
export function manilaDateKey(date = new Date()) {
  return new Date(date.getTime() + MANILA_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(dateKey, days) {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

// The hour of the day (0-23) in Manila for a UTC instant.
export function manilaHour(date = new Date()) {
  return new Date(date.getTime() + MANILA_OFFSET_MS).getUTCHours();
}
