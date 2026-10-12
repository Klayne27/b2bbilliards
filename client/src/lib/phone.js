// "09171234567" -> "0917 123 4567" for display.
export function formatMobile(mobile) {
  const digits = String(mobile ?? '').replace(/\D/g, '');
  if (digits.length !== 11) return mobile ?? '';
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}
