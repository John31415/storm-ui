import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isUnreachable } from './errors'
import { api } from './endpoints'
import type { Dataset, DatasetCreate, InferenceRequest, JobCreate } from './types'
import { isTerminal } from '../lib/jobs'

export const keys = {
  workers: ['workers'] as const,
  datasets: ['datasets'] as const,
  dataset: (id: string) => ['datasets', id] as const,
  jobs: ['jobs'] as const,
  job: (id: string) => ['jobs', id] as const,
  models: ['models'] as const,
  stats: ['inference-stats'] as const,
  model: (id: string) => ['models', id] as const,
}

const WORKERS_MS = 5_000
const JOBS_MS = 4_000
const JOBS_IDLE_MS = 10_000
const JOB_MS = 2_500
const MAX_BACKOFF_MS = 30_000

/** Intervalo creciente según los fallos seguidos; vuelve al base al recuperarse. */
function backoff(q: { state: { fetchFailureCount: number } }, base: number): number {
  const n = q.state.fetchFailureCount
  return n === 0 ? base : Math.min(base * 2 ** n, MAX_BACKOFF_MS)
}

export function useWorkers(intervalMs: number = WORKERS_MS) {
  return useQuery({
    queryKey: keys.workers,
    queryFn: ({ signal }) => api.listWorkers(undefined, { signal }),
    refetchInterval: (q) => backoff(q, intervalMs),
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

// Jobs: el backend solo avanza el estado cuando alguien consulta, así que se
// hace polling mientras haya algún job no terminal.
export function useJobs() {
  const qc = useQueryClient()
  return useQuery({
    queryKey: keys.jobs,
    queryFn: async ({ signal }) => {
      const jobs = await api.listJobs({ signal })
      // Un job que termina crea un modelo: se marca la lista de modelos como obsoleta.
      if (jobs.some((j) => j.model_id)) qc.invalidateQueries({ queryKey: keys.models })
      return jobs
    },
    refetchInterval: (q) => {
      if (q.state.fetchFailureCount > 0) return backoff(q, JOBS_MS)
      const active = q.state.data?.some((j) => !isTerminal(j.status))
      return active ? JOBS_MS : JOBS_IDLE_MS
    },
  })
}

export function useJob(id: string) {
  return useQuery({
    queryKey: keys.job(id),
    enabled: id !== '',
    queryFn: ({ signal }) => api.getJob(id, { signal }),
    refetchInterval: (q) => {
      // Error de negocio (p. ej. 404): repetir no lo arregla.
      if (q.state.error && !isUnreachable(q.state.error)) return false
      const status = q.state.data?.status
      if (status && isTerminal(status)) return false
      return backoff(q, JOB_MS)
    },
  })
}

export function useCreateJob() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: JobCreate) => api.createJob(body),
    // También si falla con 503: el job se crea igualmente (queda FAILED).
    onSettled: () => qc.invalidateQueries({ queryKey: keys.jobs }),
  })
}

// Modelos: sin polling; se refrescan al entrar y tras acciones.
export function useModels() {
  return useQuery({
    queryKey: keys.models,
    queryFn: ({ signal }) => api.listModels(undefined, { signal }),
  })
}

export function useModel(id: string) {
  return useQuery({
    queryKey: keys.model(id),
    queryFn: ({ signal }) => api.getModel(id, { signal }),
  })
}

export function useDeployModel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.deployModel(id),
    // También tras un fallo: conviene releer qué versión sigue activa.
    onSettled: () => qc.invalidateQueries({ queryKey: keys.models }),
  })
}

export function usePredict() {
  return useMutation({
    mutationFn: async (v: { modelId: string; body: InferenceRequest }) => {
      const t0 = performance.now()
      const res = await api.predict(v.modelId, v.body)
      return { ...res, latencyMs: performance.now() - t0 }
    },
  })
}

const STATS_MS = 5_000

export function useInferenceStats() {
  return useQuery({
    queryKey: keys.stats,
    queryFn: ({ signal }) => api.inferenceStats({ signal }),
    refetchInterval: (q) => backoff(q, STATS_MS),
  })
}
