// Tabla 4.2 del prompt: datasets disponibles en el servidor.
export type DatasetShortcut = { name: string; path: string; hint: string }

export const DATASET_SHORTCUTS: DatasetShortcut[] = [
  { name: 'auto-mpg', path: 'auto-mpg/auto-mpg.csv', hint: '18 KB · regresión' },
  { name: 'spotify', path: 'spotify-tracks/spotify-tracks.csv', hint: '20 MB · clustering' },
  { name: 'ag-news', path: 'ag-news/ag-news-train.jsonl', hint: '33 MB · texto' },
  { name: 'digits', path: 'digit-recognizer/digit-recognizer-train.csv', hint: '74 MB · imágenes' },
]
