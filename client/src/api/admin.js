import { http } from './http.js';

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
