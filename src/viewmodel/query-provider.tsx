import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { ApiError } from '@/model/api-client';

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) =>
              count === 0 &&
              error instanceof ApiError &&
              (error.kind === 'network' || error.kind === 'timeout' || (error.statusCode ?? 0) >= 500),
          },
        },
      }),
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const updateFocus = (state: string) => focusManager.setFocused(state === 'active');
    if (AppState.currentState) updateFocus(AppState.currentState);
    const subscription = AppState.addEventListener('change', updateFocus);
    return () => {
      subscription.remove();
      focusManager.setFocused(undefined);
    };
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
