import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { isAppError } from '@/errors/app-error';
import { emitSessionExpired } from '@/services/auth/session-events';

const MAX_RETRIES = 1;

/** Retry once on network, timeout or server failures; a rejected request (4xx) will not succeed on retry. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) return false;
  return !(isAppError(error) && error.status !== undefined && error.status < 500);
}

/** A 401 from the API means the stored session is no longer valid; the auth provider signs the user out. */
function reportIfSessionExpired(error: unknown): void {
  if (isAppError(error) && error.status === 401 && error.code === 'HTTP') emitSessionExpired();
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: reportIfSessionExpired }),
  mutationCache: new MutationCache({ onError: reportIfSessionExpired }),
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
