import '@/styles/globals.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Inter } from 'next/font/google';
import { useState } from 'react';

import type { ApiError } from '@/apis/apiConfig';
import { ErrorBoundary } from '@/components/layouts/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import type { AppPropsWithLayout } from '@/lib/types/next';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5_000,
        refetchOnWindowFocus: true,
        // Retry only failures that can succeed later (offline, 5xx, 429), with exponential backoff.
        retry: (count, error) => count < 3 && (error as ApiError).isRetryable !== false,
        retryDelay: (attempt) => Math.min(15_000, 1_000 * 2 ** attempt),
      },
      mutations: { retry: false },
    },
  });
}

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const [queryClient] = useState(makeQueryClient);
  const getLayout = Component.getLayout ?? ((page) => page);
  return (
    <QueryClientProvider client={queryClient}>
      <div className={`${inter.variable} font-sans`}>
        <ErrorBoundary>{getLayout(<Component {...pageProps} />)}</ErrorBoundary>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}
