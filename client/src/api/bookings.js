import { http, upload } from './http.js';

export const createBooking = (body) => http('/bookings', { method: 'POST', body });

// POST, not GET, so the mobile number never appears in a URL or a server log.
export const lookupBooking = ({ ref, mobile }) => http('/bookings/lookup', { method: 'POST', body: { ref, mobile } });

export function uploadProof({ ref, mobile, gcashRefNo, file }, onProgress) {
  const form = new FormData();
  form.append('mobile', mobile);
  if (gcashRefNo) form.append('gcashRefNo', gcashRefNo);
  form.append('file', file);
  return upload(`/bookings/${encodeURIComponent(ref)}/proof`, form, onProgress);
}

export const cancelBooking = ({ ref, mobile }) =>
  http(`/bookings/${encodeURIComponent(ref)}/cancel`, { method: 'POST', body: { mobile } });
