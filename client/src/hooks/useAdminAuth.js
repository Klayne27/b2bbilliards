import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMe, login, logout } from '../api/admin.js';

// Every admin query key starts with 'admin', so logging out can wipe them all at once.
const ME_KEY = ['admin', 'me'];

// Asks the server who is logged in. The session cookie is httpOnly, so the page cannot
// read it; the only way to know is to ask. A 401 error here means "not logged in".
export function useAdminMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: getMe,
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (admin) => queryClient.setQueryData(ME_KEY, admin),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    // Whether or not the request got through, drop everything admin-related from memory,
    // so nothing is left on screen for the next person who picks up the phone.
    onSettled: () => queryClient.removeQueries({ queryKey: ['admin'] }),
  });
}
