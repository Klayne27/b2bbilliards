import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveBooking,
  cancelBookingAsAdmin,
  createAdminBooking,
  getSummary,
  listBookings,
  markComplete,
  markNoShow,
  markRefunded,
  rejectBooking,
  saveSettings,
  uploadGcashQr,
} from '../api/admin.js';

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
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export const useApprovePayment = () => useBookingAction((id) => approveBooking(id));
export const useRejectPayment = () => useBookingAction(({ id, reason }) => rejectBooking(id, reason));

export const useCreateAdminBooking = () => useBookingAction((body) => createAdminBooking(body));
export const useCancelAsAdmin = () => useBookingAction(({ id, refundDue }) => cancelBookingAsAdmin(id, { refundDue }));
export const useMarkNoShow = () => useBookingAction((id) => markNoShow(id));
export const useMarkComplete = () => useBookingAction((id) => markComplete(id));
export const useMarkRefunded = () => useBookingAction((id) => markRefunded(id));

// Saving returns the new settings. Putting them straight into the ['config'] cache updates
// every page that shows a rate, hours, or policy without another request.
function useSettingsAction(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (config) => {
      queryClient.setQueryData(['config'], config);
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export const useSaveSettings = () => useSettingsAction((body) => saveSettings(body));
export const useUploadGcashQr = () => useSettingsAction((file) => uploadGcashQr(file));
