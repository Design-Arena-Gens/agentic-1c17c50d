'use client';

import { ReactNode, useMemo } from 'react';
import { SWRConfig } from 'swr';
import { useAuth } from '@/stores/auth-context';

export function AuthSWRProvider({ children }: { children: ReactNode }) {
  const { authorizedFetcher, token } = useAuth();

  const value = useMemo(
    () => ({
      fetcher: async (resource: string, init?: RequestInit) => {
        if (!token) {
          throw new Error('Not authenticated');
        }
        return authorizedFetcher(resource, init);
      },
      refreshInterval: 30000,
      errorRetryInterval: 10000,
      revalidateOnFocus: true,
    }),
    [authorizedFetcher, token]
  );

  return <SWRConfig value={value}>{children}</SWRConfig>;
}
