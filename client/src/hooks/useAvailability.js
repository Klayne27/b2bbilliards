import { useQuery } from '@tanstack/react-query';
import { getAvailability } from '../api/public.js';

// Polls every 20 seconds while the page is visible, and again whenever the tab regains focus,
// so the grid stays close to the truth without websockets.
export function useAvailability(date) {
  return useQuery({
    queryKey: ['availability', date],
    queryFn: () => getAvailability(date),
    enabled: Boolean(date),
    staleTime: 5_000,
    refetchInterval: 20_000,
  });
}
