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

/** Resumen de un error de worker: última línea no vacía del traceback. */
export function errorSummary(error: string): string {
  const lines = error.split('\n').map((l) => l.trim()).filter(Boolean)
  return lines.length ? lines[lines.length - 1] : error
}

/** Tiempo transcurrido legible, p. ej. «1 min 05 s». */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`
}

export const METRIC_LABELS: Record<Algorithm, { key: string; label: string; digits: number }[]> = {
  linear_regression: [
    { key: 'r2', label: 'R²', digits: 4 },
    { key: 'rmse', label: 'RMSE', digits: 4 },
    { key: 'mae', label: 'MAE', digits: 4 },
    { key: 'n_train', label: 'Filas de entrenamiento', digits: 0 },
    { key: 'n_test', label: 'Filas de prueba', digits: 0 },
  ],
  tfidf_logreg: [
    { key: 'accuracy', label: 'Accuracy', digits: 4 },
    { key: 'f1_macro', label: 'F1 macro', digits: 4 },
    { key: 'n_classes', label: 'Clases', digits: 0 },
    { key: 'n_train', label: 'Filas de entrenamiento', digits: 0 },
    { key: 'n_test', label: 'Filas de prueba', digits: 0 },
  ],
  kmeans: [
    { key: 'silhouette', label: 'Silhouette', digits: 4 },
    { key: 'inertia', label: 'Inercia', digits: 1 },
    { key: 'n_clusters', label: 'Clusters', digits: 0 },
    { key: 'n_samples', label: 'Muestras', digits: 0 },
  ],
  mlp: [
    { key: 'accuracy', label: 'Accuracy', digits: 4 },
    { key: 'f1_macro', label: 'F1 macro', digits: 4 },
    { key: 'n_classes', label: 'Clases', digits: 0 },
    { key: 'n_features', label: 'Características', digits: 0 },
    { key: 'n_iter', label: 'Iteraciones', digits: 0 },
    { key: 'n_train', label: 'Filas de entrenamiento', digits: 0 },
    { key: 'n_test', label: 'Filas de prueba', digits: 0 },
  ],
}

export function formatMetric(v: unknown, digits: number): string {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v)
}

/** Quita los códigos de color ANSI que Ray incluye en los errores. */
export function stripAnsi(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\u001b\[[0-9;]*m/g, '')
}
