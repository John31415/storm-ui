export type DatasetFormErrors = { name?: string; path?: string }

/** Validación de cliente de 5.2: el backend sigue siendo la autoridad. */
export function validateDatasetForm(name: string, path: string): DatasetFormErrors {
  const errors: DatasetFormErrors = {}
  if (!name.trim()) errors.name = 'El nombre no puede estar vacío.'
  const p = path.trim()
  if (!p) errors.path = 'La ruta no puede estar vacía.'
  else if (p.startsWith('/')) errors.path = 'La ruta debe ser relativa: no puede empezar por «/».'
  else if (p.split('/').includes('..')) errors.path = 'La ruta no puede contener «..».'
  return errors
}
