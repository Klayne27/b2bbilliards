// Accepts 09171234567, +639171234567, 639171234567, with spaces, dashes, dots, or brackets.
// Returns the number as "09XXXXXXXXX", or null if it is not a PH mobile number.
export function normalizeMobile(input) {
  if (typeof input !== 'string') return null;

  const compact = input.replace(/[\s\-().]/g, '');
  const match = /^(?:\+?63|0)(9\d{9})$/.exec(compact);

  return match ? `0${match[1]}` : null;
}
