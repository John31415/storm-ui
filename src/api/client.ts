import { API_BASE } from '../config'
import { ApiError } from './errors'
import type { ApiErrorBody } from './types'

type Options = {
  method?: 'GET' | 'POST'
  body?: unknown
  signal?: AbortSignal
}

function isErrorBody(x: unknown): x is ApiErrorBody {
  return typeof x === 'object' && x !== null && typeof (x as { error?: unknown }).error === 'string'
}

export async function request<T>(path: string, opts: Options = {}): Promise<T> {
  const hasBody = opts.body !== undefined

  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: opts.method ?? 'GET',
      headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
      body: hasBody ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError({ kind: 'network', detail: e instanceof Error ? e.message : null })
  }

  const text = await res.text()
  let data: unknown
  let parsed = false
  if (text) {
    try {
      data = JSON.parse(text)
      parsed = true
    } catch {
      parsed = false
    }
  }

  if (res.ok) {
    if (!parsed) throw new ApiError({ kind: 'server', status: res.status })
    return data as T
  }

  // Error con el formato único del backend: siempre es de negocio, aunque sea 5xx.
  if (isErrorBody(data)) {
    throw new ApiError({
      kind: 'business',
      status: res.status,
      code: data.error,
      detail: typeof data.detail === 'string' ? data.detail : null,
    })
  }

  // Sin cuerpo válido: 5xx = API/proxy caído; 4xx raro = tratado como no encontrado.
  if (res.status >= 500) throw new ApiError({ kind: 'server', status: res.status })
  throw new ApiError({ kind: 'business', status: res.status, code: 'http_error' })
}
