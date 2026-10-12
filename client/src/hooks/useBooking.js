import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createBooking, lookupBooking } from '../api/bookings.js';
import { isWaiting } from '../lib/bookingStatus.js';

const bookingKey = (ref, mobile) => ['booking', ref, mobile];

// Loads one booking by its code and mobile number. While it is waiting on payment or
// on the owner's review, it re-checks every 20 seconds so the page updates by itself.
export function useBooking(creds) {
  return useQuery({
    queryKey: bookingKey(creds?.ref, creds?.mobile),
    queryFn: () => lookupBooking(creds),
    enabled: Boolean(creds),
    retry: (failureCount, error) => !(error.status < 500) && failureCount < 2,
    refetchInterval: (query) => (isWaiting(query.state.data?.status) ? 20_000 : false),
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,
    onSuccess: (booking, variables) => {
      // Show the new booking at once on the status page, without a second request.
      queryClient.setQueryData(bookingKey(booking.ref, variables.mobile), booking);
    },
    onSettled: () => {
      // Success or not, the grid has probably changed.
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}
