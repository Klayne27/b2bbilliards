import { http } from './http.js';

export const getHealth = () => http('/health');
