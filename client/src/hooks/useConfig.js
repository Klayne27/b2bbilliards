import { useQuery } from '@tanstack/react-query';
import { getConfig } from '../api/public.js';

// Rate, hours, and policies. They change rarely, so keep them fresh for five minutes.
export function useConfig() {
  return useQuery({
    queryKey: ['config'],
    queryFn: getConfig,
    staleTime: 5 * 60 * 1000,
  });
}
