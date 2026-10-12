import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelBooking, createBooking, lookupBooking, uploadProof } from '../api/bookings.js';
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

// Sends the payment screenshot. `progress` runs from 0 to 1 while the file uploads.
export function useUploadProof(creds) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: ({ file, gcashRefNo }) => uploadProof({ ...creds, file, gcashRefNo }, setProgress),
    onSuccess: (booking) => queryClient.setQueryData(bookingKey(creds.ref, creds.mobile), booking),
    onError: () => setProgress(0),
  });

  return { ...mutation, progress };
}

export function useCancelBooking(creds) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => cancelBooking(creds),
    onSuccess: (booking) => {
      queryClient.setQueryData(bookingKey(creds.ref, creds.mobile), booking);
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}
