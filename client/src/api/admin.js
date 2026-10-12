import { http, upload } from './http.js';

export const login = (body) => http('/admin/login', { method: 'POST', body });
export const logout = () => http('/admin/logout', { method: 'POST', body: {} });
export const getMe = () => http('/admin/me');

export const getSummary = () => http('/admin/summary');

// params: { date, status, type, refund, q, page }; empty values are left out of the URL.
export function listBookings(params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  }
  return http(`/admin/bookings?${query}`);
}

export const approveBooking = (id) => http(`/admin/bookings/${id}/approve`, { method: 'POST', body: {} });
export const rejectBooking = (id, reason) => http(`/admin/bookings/${id}/reject`, { method: 'POST', body: { reason } });

// Walk-in or block: { type, date, tableNo, startHour, hours, name, mobile, note }
export const createAdminBooking = (body) => http('/admin/bookings', { method: 'POST', body });

const action = (name) => (id, body = {}) => http(`/admin/bookings/${id}/${name}`, { method: 'POST', body });
export const cancelBookingAsAdmin = action('cancel'); // body: { refundDue }
export const markNoShow = action('no-show');
export const markComplete = action('complete');
export const markRefunded = action('refunded');

// Settings are read from the public /public/config endpoint (same fields); only saving is admin-only.
export const saveSettings = (body) => http('/admin/settings', { method: 'PUT', body });

export function uploadGcashQr(file, onProgress) {
  const form = new FormData();
  form.append('file', file);
  return upload('/admin/settings/qr', form, onProgress);
}
