import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCreateJob, useDatasets } from '../../api/queries'
import { ApiError, userMessage } from '../../api/errors'
import type { Algorithm, JobCreate } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Field } from '../../components/Field'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { ALGORITHMS } from '../../lib/jobs'
import { ALGORITHM_INFO, validateParam } from '../../lib/algorithms'

export default function NewJobPage() {
  const datasetsQ = useDatasets()
  const create = useCreateJob()
  const notify = useToast()
  const navigate = useNavigate()
  const [search] = useSearchParams()

  const [datasetId, setDatasetId] = useState(search.get('dataset') ?? '')
  const [algorithm, setAlgorithm] = useState<Algorithm | ''>('')
  const [target, setTarget] = useState('')
  const [raw, setRaw] = useState<Record<string, string>>({})
  const [features, setFeatures] = useState<string[]>([])
  const [featureInput, setFeatureInput] = useState('')
  const [targetError, setTargetError] = useState<string | undefined>()

  const info = algorithm ? ALGORITHM_INFO[algorithm] : null
  const dataset = datasetsQ.data?.find((d) => d.id === datasetId)

  // Errores de parámetros: solo de los campos que el usuario ha rellenado.
  const paramErrors = useMemo(() => {
    const out: Record<string, string> = {}
    if (!info) return out
    for (const p of info.params) {
      const v = raw[p.key]
      if (v !== undefined && v.trim() !== '') {
        const e = validateParam(p, v)
        if (e) out[p.key] = e
      }
    }
    return out
  }, [info, raw])

  // Aviso no bloqueante si la combinación no es una de las conocidas.
  const mismatch =
    info && dataset && dataset.name !== info.recommendedDataset
      ? `Combinación no habitual: ${info.label} se probó con «${info.recommendedDataset}». Puede fallar en el servidor.`
      : null

  function pickAlgorithm(a: Algorithm) {
    setAlgorithm(a)
    setRaw({})
    setFeatures([])
    setTargetError(undefined)
    const i = ALGORITHM_INFO[a]
    setTarget(i.suggestedTarget ?? '')
  }

  // Cuerpo que se enviará: solo lo que el usuario ha cambiado.
  const body: JobCreate | null = useMemo(() => {
    if (!datasetId || !algorithm || !info) return null
    const params: Record<string, unknown> = {}
    for (const p of info.params) {
      const v = raw[p.key]
      if (v !== undefined && v.trim() !== '' && !paramErrors[p.key]) {
        params[p.key] = Number(v.replace(',', '.'))
      }
    }
    if (algorithm === 'kmeans' && features.length > 0) params.features = features
    const b: JobCreate = { dataset_id: datasetId, algorithm }
    if (info.needsTarget) b.target = target.trim()
    if (Object.keys(params).length > 0) b.params = params
    return b
  }, [datasetId, algorithm, info, raw, features, target, paramErrors])

  function addFeature() {
    const f = featureInput.trim()
    if (f && !features.includes(f)) setFeatures([...features, f])
    setFeatureInput('')
  }

  function launch() {
    setTargetError(undefined)
    if (!body) return
    if (info?.needsTarget && !target.trim()) {
      setTargetError('El target es obligatorio para este algoritmo.')
      return
    }
    create.mutate(body, {
      onSuccess: (job) => {
        notify('success', 'Entrenamiento lanzado.')
        navigate(`/jobs/${job.id}`)
      },
      onError: (err) => {
        const code = err instanceof ApiError ? err.code : null
        if (code === 'invalid_job_params') setTargetError(userMessage(err))
        else notify('error', userMessage(err))
      },
    })
  }

  // Con 503 submission_failed el job existe y queda FAILED: se enlaza desde el listado.
  const submissionFailed =
    create.error instanceof ApiError && create.error.code === 'submission_failed'

  let datasetBlock
  if (datasetsQ.isPending) datasetBlock = <Spinner />
  else if (!datasetsQ.data) datasetBlock = <ErrorState error={datasetsQ.error} onRetry={() => datasetsQ.refetch()} />
  else if (datasetsQ.data.length === 0)
    datasetBlock = (
      <EmptyState title="Aún no hay datasets">
        <Link className="link-btn" to="/datasets">Registra uno primero.</Link>
      </EmptyState>
    )
  else
    datasetBlock = (
      <Field label="Dataset">
        {(c) => (
          <select {...c} className="input" value={datasetId} onChange={(e) => setDatasetId(e.target.value)}>
            <option value="">Elige un dataset…</option>
            {datasetsQ.data!.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
      </Field>
    )

  const canLaunch =
    !!body && Object.keys(paramErrors).length === 0 && !create.isPending

  return (
    <>
      <PageHeader title="Nuevo entrenamiento" description="Elige dataset y algoritmo, y lanza el job en el clúster." />
      <div className="stack">
        <Card title="1. Dataset">{datasetBlock}</Card>

        <Card title="2. Algoritmo">
          <div className="algo-grid">
            {ALGORITHMS.map((a) => {
              const i = ALGORITHM_INFO[a]
              return (
                <button
                  key={a}
                  type="button"
                  className={`algo${algorithm === a ? ' algo--active' : ''}`}
                  aria-pressed={algorithm === a}
                  onClick={() => pickAlgorithm(a)}
                >
                  <strong>{i.label}</strong>
                  <span className="muted">{i.problem}</span>
                  <span>{i.description}</span>
                  <span className="muted">Dataset recomendado: {i.recommendedDataset}</span>
                </button>
              )
            })}
          </div>
          {mismatch && <div className="notice">{mismatch}</div>}
        </Card>

        {info && info.needsTarget && (
          <Card title="3. Target">
            <Field
              label="Columna objetivo"
              hint={info.suggestedTarget ? `Sugerido: ${info.suggestedTarget}` : undefined}
              error={targetError}
            >
              {(c) => (
                <input {...c} className="input" value={target}
                  onChange={(e) => setTarget(e.target.value)} autoComplete="off" />
              )}
            </Field>
          </Card>
        )}

        {info && (
          <Card title="4. Parámetros avanzados">
            <details>
              <summary>Mostrar parámetros (opcionales)</summary>
              <div className="params">
                {info.params.map((p) => (
                  <Field key={p.key} label={p.label} hint={`${p.hint} Por defecto: ${p.def}`} error={paramErrors[p.key]}>
                    {(c) => (
                      <input {...c} className="input" inputMode="decimal" placeholder={String(p.def)}
                        value={raw[p.key] ?? ''}
                        onChange={(e) => setRaw({ ...raw, [p.key]: e.target.value })} />
                    )}
                  </Field>
                ))}
                {algorithm === 'kmeans' && (
                  <div>
                    <Field label="features" hint="Vacío = las 9 columnas de audio de Spotify. Escribe un nombre y pulsa Añadir.">
                      {(c) => (
                        <div className="inline">
                          <input {...c} className="input" value={featureInput}
                            onChange={(e) => setFeatureInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature() } }} />
                          <Button onClick={addFeature}>Añadir</Button>
                        </div>
                      )}
                    </Field>
                    <div className="chips">
                      {features.map((f) => (
                        <span className="chip chip--static" key={f}>
                          {f}{' '}
                          <button type="button" className="chip__x" aria-label={`Quitar ${f}`}
                            onClick={() => setFeatures(features.filter((x) => x !== f))}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </details>
          </Card>
        )}

        <Card title="5. Resumen">
          {body ? (
            <pre className="pre">{JSON.stringify(body, null, 2)}</pre>
          ) : (
            <p className="muted">Elige un dataset y un algoritmo para ver lo que se enviará.</p>
          )}
          {submissionFailed && (
            <div className="state state--error state--left" role="alert">
              <strong>El clúster no aceptó el entrenamiento</strong>
              <p>El job se creó y quedó como fallido. <Link className="link-btn" to="/jobs">Verlo en el listado</Link></p>
            </div>
          )}
          <div className="actions" style={{ marginTop: 'var(--sp-3)' }}>
            <Button variant="primary" disabled={!canLaunch} onClick={launch}>
              {create.isPending ? 'Lanzando…' : 'Lanzar'}
            </Button>
            <Link className="btn" to="/jobs">Cancelar</Link>
          </div>
        </Card>
      </div>
    </>
  )
}
