import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

// If any admin request comes back 401, the session has ended (expired, or logged out in
// another tab). Re-checking "who am I" makes the admin frame send the owner to the login page.
function onAdminAuthError(error, queryKey) {
  const isAdminCall = !queryKey || (queryKey[0] === 'admin' && queryKey[1] !== 'me');
  if (error?.status === 401 && isAdminCall) {
    queryClient.invalidateQueries({ queryKey: ['admin', 'me'] });
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (error, query) => onAdminAuthError(error, query.queryKey) }),
  mutationCache: new MutationCache({ onError: (error) => onAdminAuthError(error) }),
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      // Retry once for network or server trouble; a 4xx answer will not change by asking again.
      retry: (failureCount, error) => !(error?.status >= 400 && error?.status < 500) && failureCount < 1,
      refetchOnWindowFocus: true,
    },
  },
});
