import type { Algorithm } from '../api/types'

export type ParamDef = {
  key: string
  label: string
  kind: 'int' | 'float'
  min?: number
  max?: number
  def: number
  hint: string
}

export type AlgorithmInfo = {
  label: string
  problem: string
  description: string
  recommendedDataset: string // nombre sugerido (tabla 4.2)
  needsTarget: boolean
  suggestedTarget?: string
  params: ParamDef[]
}

const testSize: ParamDef = {
  key: 'test_size', label: 'test_size', kind: 'float', min: 0, max: 1, def: 0.2,
  hint: 'Proporción reservada para prueba (0-1).',
}
const randomState: ParamDef = {
  key: 'random_state', label: 'random_state', kind: 'int', def: 42,
  hint: 'Semilla aleatoria.',
}

export const ALGORITHM_INFO: Record<Algorithm, AlgorithmInfo> = {
  linear_regression: {
    label: 'Regresión lineal',
    problem: 'Regresión',
    description: 'Predice un valor numérico a partir de columnas numéricas.',
    recommendedDataset: 'auto-mpg',
    needsTarget: true,
    suggestedTarget: 'mpg',
    params: [testSize, randomState],
  },
  tfidf_logreg: {
    label: 'TF-IDF + regresión logística',
    problem: 'Clasificación de texto',
    description: 'Clasifica texto (columnas title y description) en categorías.',
    recommendedDataset: 'ag-news',
    needsTarget: true,
    suggestedTarget: 'label',
    params: [
      testSize, randomState,
      { key: 'max_features', label: 'max_features', kind: 'int', min: 100, def: 20000, hint: 'Entero ≥ 100.' },
      { key: 'max_iter', label: 'max_iter', kind: 'int', min: 1, def: 200, hint: 'Entero ≥ 1.' },
    ],
  },
  kmeans: {
    label: 'K-Means',
    problem: 'Clustering (sin target)',
    description: 'Agrupa filas parecidas en clusters, sin etiquetas.',
    recommendedDataset: 'spotify',
    needsTarget: false,
    params: [
      { key: 'n_clusters', label: 'n_clusters', kind: 'int', min: 2, max: 50, def: 5, hint: 'Entero entre 2 y 50.' },
      { key: 'n_init', label: 'n_init', kind: 'int', min: 1, def: 10, hint: 'Entero ≥ 1.' },
      randomState,
    ],
  },
  mlp: {
    label: 'Red neuronal (MLP)',
    problem: 'Clasificación de imágenes',
    description: 'Clasifica imágenes de 784 píxeles (dígitos manuscritos).',
    recommendedDataset: 'digits',
    needsTarget: true,
    suggestedTarget: 'label',
    params: [
      testSize, randomState,
      { key: 'hidden_layer_size', label: 'hidden_layer_size', kind: 'int', min: 1, max: 1024, def: 128, hint: 'Entero entre 1 y 1024.' },
      { key: 'max_iter', label: 'max_iter', kind: 'int', min: 1, def: 100, hint: 'Entero ≥ 1.' },
    ],
  },
}

/** Valida un valor de texto contra su definición. Devuelve el error o null. */
export function validateParam(def: ParamDef, raw: string): string | null {
  const v = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || Number.isNaN(v)) return 'Debe ser un número.'
  if (def.kind === 'int' && !Number.isInteger(v)) return 'Debe ser un entero.'
  if (def.key === 'test_size' && (v <= 0 || v >= 1)) return 'Debe estar entre 0 y 1 (sin incluirlos).'
  if (def.min !== undefined && v < def.min) return `Mínimo ${def.min}.`
  if (def.max !== undefined && v > def.max) return `Máximo ${def.max}.`
  return null
}
