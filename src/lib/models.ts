import type { Algorithm, Model } from '../api/types'
import { ALGORITHMS } from './jobs'

const nf4 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 4, maximumFractionDigits: 4 })

/** El nombre es `{dataset}-{algoritmo}`: se deduce el algoritmo por el sufijo. */
export function algorithmOf(name: string): Algorithm | null {
  return ALGORITHMS.find((a) => name.endsWith(`-${a}`)) ?? null
}

const KEY: Record<Algorithm, { key: string; label: string }> = {
  linear_regression: { key: 'r2', label: 'R²' },
  tfidf_logreg: { key: 'accuracy', label: 'Accuracy' },
  mlp: { key: 'accuracy', label: 'Accuracy' },
  kmeans: { key: 'silhouette', label: 'Silhouette' },
}

export function modelMetric(m: Model): string {
  const a = algorithmOf(m.name)
  if (!a) return '—'
  const v = m.metrics[KEY[a].key]
  return typeof v === 'number' ? `${KEY[a].label} ${nf4.format(v)}` : '—'
}

export type ModelGroup = { name: string; versions: Model[] }

/** Agrupa por nombre; versiones de más nueva a más antigua; grupos por última versión. */
export function groupByName(models: Model[]): ModelGroup[] {
  const map = new Map<string, Model[]>()
  for (const m of models) map.set(m.name, [...(map.get(m.name) ?? []), m])
  const groups = [...map.entries()].map(([name, versions]) => ({
    name,
    versions: versions.sort((a, b) => b.version - a.version),
  }))
  return groups.sort((a, b) =>
    b.versions[0].created_at.localeCompare(a.versions[0].created_at),
  )
}
