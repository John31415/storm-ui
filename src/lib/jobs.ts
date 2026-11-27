import type { Algorithm, Job, JobStatus } from '../api/types'

export const ALGORITHM_LABELS: Record<Algorithm, string> = {
  linear_regression: 'Regresión lineal',
  tfidf_logreg: 'TF-IDF + regresión logística',
  kmeans: 'K-Means',
  mlp: 'Red neuronal (MLP)',
}

export const ALGORITHMS = Object.keys(ALGORITHM_LABELS) as Algorithm[]
export const JOB_STATUSES: JobStatus[] = ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED']

export function isTerminal(status: JobStatus): boolean {
  return status === 'SUCCEEDED' || status === 'FAILED'
}

/** En la respuesta, `params` trae `target` mezclado: se separa para mostrarlo. */
export function splitParams(params: Record<string, unknown>) {
  const { target, ...rest } = params
  return { target: typeof target === 'string' ? target : null, rest }
}

const METRIC_BY_ALGORITHM: Record<Algorithm, { key: string; label: string }> = {
  linear_regression: { key: 'r2', label: 'R²' },
  tfidf_logreg: { key: 'accuracy', label: 'Accuracy' },
  mlp: { key: 'accuracy', label: 'Accuracy' },
  kmeans: { key: 'silhouette', label: 'Silhouette' },
}

const nf4 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 4, maximumFractionDigits: 4 })

/** Métrica principal de un job terminado con éxito; null si aún no aplica. */
export function primaryMetric(job: Job): { label: string; value: string } | null {
  if (job.status !== 'SUCCEEDED' || !job.metrics) return null
  const { key, label } = METRIC_BY_ALGORITHM[job.algorithm]
  const v = job.metrics[key]
  return { label, value: typeof v === 'number' ? nf4.format(v) : '—' }
}

export function jobWorker(job: Job): string | null {
  const w = job.metrics?.worker
  return typeof w === 'string' ? w : null
}
