import { http } from './http.js';

export const createBooking = (body) => http('/bookings', { method: 'POST', body });

// POST, not GET, so the mobile number never appears in a URL or a server log.
export const lookupBooking = ({ ref, mobile }) => http('/bookings/lookup', { method: 'POST', body: { ref, mobile } });
