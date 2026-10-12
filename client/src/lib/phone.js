// "09171234567" -> "0917 123 4567" for display.
export function formatMobile(mobile) {
  const digits = String(mobile ?? '').replace(/\D/g, '');
  if (digits.length !== 11) return mobile ?? '';
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

// Same rule as the server (server/src/lib/phone.js): returns "09XXXXXXXXX" or null.
// Used only to give instant feedback; the server checks again.
export function normalizeMobile(input) {
  if (typeof input !== 'string') return null;
  const compact = input.replace(/[\s\-().]/g, '');
  const match = /^(?:\+?63|0)(9\d{9})$/.exec(compact);
  return match ? `0${match[1]}` : null;
}
