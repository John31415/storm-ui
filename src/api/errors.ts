export type ApiErrorKind = 'network' | 'server' | 'business'

type ApiErrorInit = {
  kind: ApiErrorKind
  status?: number | null
  code?: string | null
  detail?: string | null
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | null
  readonly code: string | null
  readonly detail: string | null

  constructor(init: ApiErrorInit) {
    super(init.detail ?? init.code ?? init.kind)
    this.name = 'ApiError'
    this.kind = init.kind
    this.status = init.status ?? null
    this.code = init.code ?? null
    this.detail = init.detail ?? null
  }
}

const NOT_FOUND = 'El recurso ya no existe o el enlace es incorrecto.'

// Tabla 5.8 del prompt maestro.
const messages: Record<string, string> = {
  dataset_already_exists: 'Ya existe un dataset con ese nombre.',
  dataset_file_not_found: 'No se encontró ese archivo en el servidor.',
  invalid_dataset_path: 'La ruta no es válida: debe ser relativa a la carpeta de datasets.',
  unsupported_dataset_format: 'Solo se admiten archivos .csv y .jsonl.',
  dataset_not_found: NOT_FOUND,
  job_not_found: NOT_FOUND,
  model_not_found: NOT_FOUND,
  http_error: NOT_FOUND,
  algorithm_not_available: 'Algoritmo no disponible.',
  invalid_job_params: 'Revisa el target y los parámetros.',
  submission_failed: 'El clúster no aceptó el entrenamiento; el job quedó como fallido.',
  model_not_deployed: 'Este modelo no es la versión activa; despliégalo para usarlo.',
  invalid_features: 'Los datos de entrada no coinciden con lo que espera el modelo.',
  model_artifact_unavailable: 'No se pudo cargar el modelo desde el almacenamiento.',
  inference_failed: 'La predicción falló.',
  validation_error: 'Hay campos incorrectos o ausentes.',
}

// Códigos cuyo `detail` aporta información útil al usuario.
const withDetail = new Set(['invalid_job_params', 'invalid_features', 'validation_error'])

const OFFLINE = 'Sin conexión con la API; reintentando.'

/** La API o el clúster no responden (no es un error de negocio). */
export function isUnreachable(err: unknown): boolean {
  return err instanceof ApiError && (err.kind === 'network' || err.kind === 'server')
}

export function userMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Ocurrió un error inesperado.'
  if (err.kind !== 'business') return OFFLINE
  const base = (err.code && messages[err.code]) || 'La API devolvió un error no reconocido.'
  return err.code && withDetail.has(err.code) && err.detail ? `${base} ${err.detail}` : base
}

/** Política de reintentos de TanStack Query: solo si la API no responde. */
export function shouldRetry(failureCount: number, err: unknown): boolean {
  return isUnreachable(err) && failureCount < 3
}
