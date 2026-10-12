import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../api/public.js';

export function useHealth() {
  return useQuery({ queryKey: ['health'], queryFn: getHealth });
}
