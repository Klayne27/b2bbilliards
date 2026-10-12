import { http } from './http.js';

export const getConfig = () => http('/public/config');

export const getAvailability = (date) => http(`/public/availability?date=${encodeURIComponent(date)}`);

export const getStatus = () => http('/public/status');
