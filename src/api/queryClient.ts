import { QueryClient } from '@tanstack/react-query'
import { shouldRetry } from './errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
      refetchOnWindowFocus: true,
      staleTime: 0,
    },
    mutations: { retry: false },
  },
})
