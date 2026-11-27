type Example = Record<string, number>

// Varios ejemplos coherentes por modelo; el botón elige uno al azar.
export const EXAMPLES: Record<string, Example[]> = {
  'auto-mpg-linear_regression': [
    { cylinders: 4, displacement: 120, horsepower: 90, weight: 2500, acceleration: 15, 'model year': 78, origin: 1 },
    { cylinders: 8, displacement: 350, horsepower: 165, weight: 3693, acceleration: 11.5, 'model year': 70, origin: 1 },
    { cylinders: 4, displacement: 97, horsepower: 75, weight: 2171, acceleration: 16, 'model year': 80, origin: 3 },
    { cylinders: 6, displacement: 232, horsepower: 100, weight: 2945, acceleration: 16, 'model year': 73, origin: 1 },
    { cylinders: 4, displacement: 113, horsepower: 95, weight: 2278, acceleration: 15.5, 'model year': 82, origin: 3 },
  ],
  'spotify-kmeans': [
    { danceability: 0.7, energy: 0.6, loudness: -6, speechiness: 0.05, acousticness: 0.2, instrumentalness: 0, liveness: 0.1, valence: 0.5, tempo: 120 },
    { danceability: 0.9, energy: 0.85, loudness: -4, speechiness: 0.08, acousticness: 0.05, instrumentalness: 0, liveness: 0.2, valence: 0.8, tempo: 128 },
    { danceability: 0.3, energy: 0.2, loudness: -18, speechiness: 0.04, acousticness: 0.9, instrumentalness: 0.6, liveness: 0.1, valence: 0.2, tempo: 80 },
    { danceability: 0.6, energy: 0.9, loudness: -5, speechiness: 0.06, acousticness: 0.01, instrumentalness: 0, liveness: 0.3, valence: 0.4, tempo: 150 },
    { danceability: 0.8, energy: 0.5, loudness: -9, speechiness: 0.3, acousticness: 0.15, instrumentalness: 0, liveness: 0.15, valence: 0.6, tempo: 95 },
  ],
}

/** Elige un ejemplo al azar de la lista, evitando repetir el anterior. */
export function pickExample(list: Example[], last: number | null): { example: Example; index: number } {
  let i = Math.floor(Math.random() * list.length)
  if (list.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length
  return { example: list[i], index: i }
}

// Mapeo estándar de AG News (no verificado contra el archivo del proyecto).
export const AG_NEWS_CLASSES: Record<number, string> = {
  1: 'World', 2: 'Sports', 3: 'Business', 4: 'Sci/Tech',
}

/** Valida los campos tabulares: todos presentes y numéricos. */
export function parseTabular(
  names: string[],
  raw: Record<string, string>,
): { values: Record<string, number>; errors: Record<string, string> } {
  const values: Record<string, number> = {}
  const errors: Record<string, string> = {}
  for (const n of names) {
    const t = (raw[n] ?? '').trim().replace(',', '.')
    const v = Number(t)
    if (t === '') errors[n] = 'Obligatorio.'
    else if (Number.isNaN(v)) errors[n] = 'Debe ser un número.'
    else values[n] = v
  }
  return { values, errors }
}

export const TEXT_EXAMPLES: string[] = [
  'Stocks rally as oil prices fall and investors cheer earnings',
  'Local team wins the championship after a dramatic overtime goal',
  'Scientists unveil a new processor that doubles battery life in laptops',
  'Leaders meet in Geneva to negotiate a ceasefire after weeks of conflict',
  'Tech giant announces new software update for its smartphone line',
]

/** Nombre de clase de AG News (mapeo estándar, no verificado). */
export function agNewsClass(modelName: string, prediction: unknown): string | null {
  if (modelName !== 'ag-news-tfidf_logreg' || typeof prediction !== 'number') return null
  return AG_NEWS_CLASSES[prediction] ?? null
}

export const CANVAS_SIZE = 28

/** Serializa la cuadrícula (fila * 28 + columna) a pixel0…pixel783. */
export function gridToFeatures(grid: Uint8Array): Record<string, number> {
  const out: Record<string, number> = {}
  for (let i = 0; i < grid.length; i++) out[`pixel${i}`] = grid[i]
  return out
}

export function isBlank(grid: Uint8Array): boolean {
  return grid.every((v) => v === 0)
}
