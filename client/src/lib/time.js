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
