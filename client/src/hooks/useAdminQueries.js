import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { approveBooking, getSummary, listBookings, rejectBooking } from '../api/admin.js';

// The admin panel has no push notifications yet, so it re-checks every 30 seconds
// (and whenever the tab regains focus).
const POLL_MS = 30_000;

export function useAdminSummary() {
  return useQuery({ queryKey: ['admin', 'summary'], queryFn: getSummary, refetchInterval: POLL_MS });
}

export function useAdminBookings(params) {
  return useQuery({
    queryKey: ['admin', 'bookings', params],
    queryFn: () => listBookings(params),
    refetchInterval: POLL_MS,
    placeholderData: keepPreviousData, // keep showing the old list while a new date or filter loads
  });
}

// After any action, reload every bookings list and the counts, whether it worked or not:
// a 409 means the booking changed under us, and the lists should show its real state.
function useBookingAction(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'summary'] });
    },
  });
}

export const useApprovePayment = () => useBookingAction((id) => approveBooking(id));
export const useRejectPayment = () => useBookingAction(({ id, reason }) => rejectBooking(id, reason));
