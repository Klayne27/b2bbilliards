import { http } from './http.js';

export const login = (body) => http('/admin/login', { method: 'POST', body });
export const logout = () => http('/admin/logout', { method: 'POST', body: {} });
export const getMe = () => http('/admin/me');
