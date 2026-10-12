// All display times are Asia/Manila, whatever the phone's own timezone is.
export const MANILA_TZ = 'Asia/Manila';

// 10 -> "10 AM", 13 -> "1 PM", 12 -> "12 NN", 0 or 24 -> "12 MN"
export function formatHour(hour) {
  const h = hour % 24;
  if (h === 0) return '12 MN';
  if (h === 12) return '12 NN';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export function formatHourRange(openHour, closeHour) {
  return `${formatHour(openHour)} – ${formatHour(closeHour)}`;
}

export function manilaWeekday(date = new Date()) {
  return new Intl.DateTimeFormat('en-PH', { weekday: 'long', timeZone: MANILA_TZ }).format(date);
}

// "2026-12-25" -> "Fri, Dec 25"
export function formatDateKey(dateKey) {
  const date = new Date(`${dateKey}T00:00:00+08:00`);
  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: MANILA_TZ,
  }).format(date);
}

// Today's date in Manila as "YYYY-MM-DD".
export function manilaDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: MANILA_TZ }).format(date);
}

export function addDays(dateKey, days) {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Today and the following days as date keys, e.g. upcomingDateKeys(15).
export function upcomingDateKeys(count, from = new Date()) {
  const today = manilaDateKey(from);
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}

// "2026-10-17" -> { weekday: "Sat", day: "17", month: "Oct" }
export function dateKeyParts(dateKey) {
  const parts = new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: MANILA_TZ,
  }).formatToParts(new Date(`${dateKey}T00:00:00+08:00`));

  const get = (type) => parts.find((part) => part.type === type)?.value ?? '';
  return { weekday: get('weekday'), day: get('day'), month: get('month') };
}

// The Manila hour (0-23) of a UTC instant or ISO string.
export function manilaHour(date) {
  return Number(
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: MANILA_TZ }).format(new Date(date)),
  );
}

// A booking's start as { dateLabel: "Sat, Oct 17", timeLabel: "7 PM – 9 PM" }.
export function formatBookingTime(startAt, hours) {
  const start = new Date(startAt);
  const startHour = manilaHour(start);
  return {
    dateLabel: formatDateKey(manilaDateKey(start)),
    timeLabel: formatHourRange(startHour, startHour + hours),
  };
}

// How long ago something happened, in short form: "just now", "12 min", "3 h", "2 d".
export function timeSince(date, now = Date.now()) {
  const minutes = Math.floor((now - new Date(date).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / (60 * 24))} d`;
}
