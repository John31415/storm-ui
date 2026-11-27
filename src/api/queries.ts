import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './endpoints'
import type { Dataset, DatasetCreate } from './types'

export const keys = {
  workers: ['workers'] as const,
  datasets: ['datasets'] as const,
  dataset: (id: string) => ['datasets', id] as const,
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

// Datasets: sin polling; se refrescan al entrar y tras acciones (invalidación).
export function useDatasets() {
  return useQuery({
    queryKey: keys.datasets,
    queryFn: ({ signal }) => api.listDatasets({ signal }),
  })
}

export function useDataset(id: string | null, initial?: Dataset) {
  return useQuery({
    queryKey: keys.dataset(id ?? ''),
    queryFn: ({ signal }) => api.getDataset(id as string, { signal }),
    enabled: id !== null,
    placeholderData: initial,
  })
}

export function useCreateDataset() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: DatasetCreate) => api.createDataset(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.datasets }),
  })
}
