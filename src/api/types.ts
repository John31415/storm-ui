// Tipos del contrato HTTP de STORM (sección 4 del prompt maestro).

export type Algorithm = 'linear_regression' | 'tfidf_logreg' | 'kmeans' | 'mlp'
export type JobStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED'
export type WorkerStatus = 'ALIVE' | 'DEAD'

export type ApiErrorBody = {
  error: string
  detail?: string
}

export type Dataset = {
  id: string
  name: string
  path: string
  format: 'csv' | 'jsonl'
  size_bytes: number
  created_at: string
}

export type DatasetCreate = { name: string; path: string }

// Claves variables según algoritmo; `worker` es provisional en el backend.
export type Metrics = Record<string, unknown> & { worker?: string }

export type Job = {
  id: string
  dataset_id: string
  algorithm: Algorithm
  // Incluye `target` mezclado con el resto de parámetros.
  params: Record<string, unknown>
  status: JobStatus
  created_at: string
  started_at: string | null
  finished_at: string | null
  error: string | null
  metrics: Metrics | null
  model_id: string | null
}

export type JobCreate = {
  dataset_id: string
  algorithm: Algorithm
  target?: string | null
  params?: Record<string, unknown>
}

export type Model = {
  id: string
  name: string
  version: number
  job_id: string
  metrics: Metrics
  created_at: string
  is_active: boolean
}

export type InferenceRequest = {
  features: Record<string, number | string>
}

export type InferenceResponse = {
  model_id: string
  prediction: number | string
}

export type LatencyBlock = {
  total: number
  errors: number
  avg_latency_ms: number | null
  p95_latency_ms: number | null
}

export type InferenceStats = {
  global: LatencyBlock
  by_model: (LatencyBlock & { model_id: string })[]
}

export type WorkerInfo = {
  hostname: string
  status: WorkerStatus
  cpus_total: number
}
