import { randomInt } from 'node:crypto';

// No 0/O, 1/I/L: the code is read off a screen and typed back in.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const LENGTH = 6;
const PATTERN = new RegExp(`^BB-[${ALPHABET}]{${LENGTH}}$`);

// e.g. "BB-7K3QXM". About 887 million combinations; uniqueness is enforced by the index on bookings.ref.
export function generateRef() {
  let code = '';
  for (let i = 0; i < LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `BB-${code}`;
}

// Tidies what a customer typed ("bb-7k3qxm", "7K3QXM") and returns a valid ref or null.
export function normalizeRef(input) {
  if (typeof input !== 'string') return null;

  const chars = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  // 8 characters means the "BB" prefix was typed; 6 means only the code was.
  const code = chars.length === LENGTH + 2 && chars.startsWith('BB') ? chars.slice(2) : chars;
  const ref = `BB-${code}`;

  return PATTERN.test(ref) ? ref : null;
}
