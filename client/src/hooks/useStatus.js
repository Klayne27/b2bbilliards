import { useQuery } from '@tanstack/react-query';
import { getStatus } from '../api/public.js';

// Open or closed, and tables free right now. Re-checked every minute while the page is visible.
export function useStatus() {
  return useQuery({
    queryKey: ['status'],
    queryFn: getStatus,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
