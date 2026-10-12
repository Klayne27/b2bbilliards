import { http } from './http.js';

export const getConfig = () => http('/public/config');
