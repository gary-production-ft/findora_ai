import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isOfflineError, isPermissionDeniedError, isUnauthorizedError } from '@/lib/api-client';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          if (
            isOfflineError(error) ||
            isUnauthorizedError(error) ||
            isPermissionDeniedError(error)
          ) {
            return false;
          }
          return failureCount < 2;
        },
      },
    },
  });
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => createQueryClient());

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
