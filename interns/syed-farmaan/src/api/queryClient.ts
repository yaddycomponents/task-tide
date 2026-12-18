import { QueryCache, QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { ApiError } from './client';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // Runs once for every query that fails. A 401 means the token expired or was revoked:
    // log out (ProtectedRoute then sends the user to /login, remembering the page) and drop cached data.
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        useAuthStore.getState().logout();
        queryClient.clear();
      }
    },
  }),
  defaultOptions: {
    queries: {
      // Data counts as fresh for 30 s, so switching back to a filter you just saw doesn't refetch.
      staleTime: 30_000,
      // Retry network and server (5xx) failures up to twice. A 4xx won't fix itself, so don't retry it.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});
