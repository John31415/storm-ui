const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

/** Tamaño legible en base 1000 (coincide con las cifras del contrato). */
export function formatBytes(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`
  if (bytes < 1_000_000) return `${nf.format(bytes / 1000)} KB`
  if (bytes < 1_000_000_000) return `${nf.format(bytes / 1_000_000)} MB`
  return `${nf.format(bytes / 1_000_000_000)} GB`
}

/** Fecha ISO UTC (sufijo Z) mostrada en hora local. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })
}
