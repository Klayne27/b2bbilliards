// Remembers the last booking on this phone so the status page opens without retyping.
// Only the code and the customer's own mobile number are kept. Storage can be
// unavailable (private mode), so every access is wrapped and failure is harmless.
const KEY = 'b2b.recentBooking';

export function saveRecentBooking({ ref, mobile }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ref, mobile }));
  } catch {
    // The customer can still look the booking up by hand.
  }
}

export function loadRecentBooking() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return value?.ref && value?.mobile ? { ref: value.ref, mobile: value.mobile } : null;
  } catch {
    return null;
  }
}

export function clearRecentBooking() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
