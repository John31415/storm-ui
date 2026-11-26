import { useQuery } from '@tanstack/react-query'
import { api } from './endpoints'

export const keys = {
  workers: ['workers'] as const,
}

const WORKERS_MS = 5_000
const MAX_BACKOFF_MS = 30_000

export function useWorkers() {
  return useQuery({
    queryKey: keys.workers,
    queryFn: ({ signal }) => api.listWorkers(undefined, { signal }),
    refetchInterval: (q) => {
      const fails = q.state.fetchFailureCount > 0 ? q.state.fetchFailureCount : 0
      const errs = q.state.errorUpdateCount
      const n = Math.max(fails, errs)
      return n === 0 ? WORKERS_MS : Math.min(WORKERS_MS * 2 ** n, MAX_BACKOFF_MS)
    },
  })
}
