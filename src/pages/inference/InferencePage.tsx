import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { keys, useModels, usePredict } from '../../api/queries'
import { ApiError, userMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Field } from '../../components/Field'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { History, type HistoryItem } from './History'
import { StatsPanel } from './StatsPanel'
import { DigitCanvas, type DigitCanvasHandle } from './DigitCanvas'
import { EXAMPLES, TEXT_EXAMPLES, agNewsClass, gridToFeatures, isBlank, parseTabular, pickExample } from '../../lib/inference'
import { ALGORITHM_LABELS } from '../../lib/jobs'
import { algorithmOf } from '../../lib/models'

export default function InferencePage() {
  const { modelId = '' } = useParams()
  const navigate = useNavigate()
  const modelsQ = useModels()
  const predict = usePredict()
  const qc = useQueryClient()
  const [history, setHistory] = useState<HistoryItem[]>([])
  const nextId = useRef(1)

  function run(summary: string, body: { features: Record<string, number | string> }) {
    if (!selected) return
    const model = `${selected.name} (v${selected.version})`
    const push = (result: string, latency: string, failed: boolean) => {
      setHistory((h) => [
        { id: nextId.current++, at: new Date().toLocaleTimeString('es-ES'), model, input: summary, result, latency, failed },
        ...h,
      ].slice(0, 20))
      qc.invalidateQueries({ queryKey: keys.stats })
    }
    predict.mutate(
      { modelId: selected.id, body },
      {
        onSuccess: (r) => push(String(r.prediction), `${r.latencyMs.toFixed(1).replace('.', ',')} ms`, false),
        onError: (e) => push(e instanceof ApiError && e.code ? e.code : 'error', '—', true),
      },
    )
  }
  const [raw, setRaw] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const lastExample = useRef<number | null>(null)
  const [text, setText] = useState('')
  const canvasRef = useRef<DigitCanvasHandle>(null)
  const [canvasError, setCanvasError] = useState<string | undefined>()
  const [textError, setTextError] = useState<string | undefined>()

  const active = useMemo(
    () => (modelsQ.data ?? []).filter((m) => m.is_active).sort((a, b) => a.name.localeCompare(b.name)),
    [modelsQ.data],
  )
  const selected = modelsQ.data?.find((m) => m.id === modelId) ?? null
  const algorithm = selected ? algorithmOf(selected.name) : null
  const tabular = algorithm === 'linear_regression' || algorithm === 'kmeans'
  const isText = algorithm === 'tfidf_logreg'
  const isImage = algorithm === 'mlp'
  const names = Array.isArray(selected?.metrics.features) ? (selected!.metrics.features as string[]) : []
  const examples = selected ? EXAMPLES[selected.name] : undefined

  function choose(id: string) {
    setRaw({})
    setErrors({})
    setText('')
    setTextError(undefined)
    predict.reset()
    navigate(id ? `/inference/${id}` : '/inference')
  }

  function send() {
    if (!selected) return
    const { values, errors: errs } = parseTabular(names, raw)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    run(names.slice(0, 3).map((n) => `${n}=${values[n]}`).join(', ') + (names.length > 3 ? ', …' : ''), { features: values })
  }

  function sendImage() {
    if (!selected || !canvasRef.current) return
    const grid = canvasRef.current.getGrid()
    if (isBlank(grid)) {
      setCanvasError('Dibuja un dígito antes de predecir.')
      return
    }
    setCanvasError(undefined)
    run('imagen 28×28', { features: gridToFeatures(grid) })
  }

  function sendText() {
    if (!selected) return
    if (!text.trim()) {
      setTextError('Escribe un texto.')
      return
    }
    setTextError(undefined)
    run(text.length > 40 ? `${text.slice(0, 40)}…` : text, { features: { text } })
  }

  function fillText() {
    let idx = Math.floor(Math.random() * TEXT_EXAMPLES.length)
    if (idx === lastExample.current) idx = (idx + 1) % TEXT_EXAMPLES.length
    lastExample.current = idx
    setText(TEXT_EXAMPLES[idx])
    setTextError(undefined)
  }

  function fillExample() {
    if (!examples) return
    const { example, index } = pickExample(examples, lastExample.current)
    lastExample.current = index
    // Solo las features que el modelo espera (p. ej. un K-Means con 2 columnas).
    setRaw(Object.fromEntries(names.filter((n) => n in example).map((n) => [n, String(example[n])])))
    setErrors({})
  }

  const err = predict.error
  const code = err instanceof ApiError ? err.code : null

  let form = null
  if (selected && !selected.is_active) {
    form = (
      <div className="notice">
        Esta versión no está activa, así que no admite inferencia.{' '}
        <Link className="link-btn" to={`/models/${selected.id}`}>Ir a desplegarla</Link>
      </div>
    )
  } else if (selected && tabular) {
    form = (
      <>
        <div className="params">
          {names.map((n) => (
            <Field key={n} label={n} error={errors[n]}>
              {(c) => (
                <input {...c} className="input" inputMode="decimal" value={raw[n] ?? ''}
                  onChange={(e) => setRaw({ ...raw, [n]: e.target.value })} />
              )}
            </Field>
          ))}
        </div>
        <div className="actions" style={{ marginTop: 'var(--sp-3)' }}>
          <Button variant="primary" onClick={send} disabled={predict.isPending}>
            {predict.isPending ? 'Prediciendo…' : 'Predecir'}
          </Button>
          {examples && <Button onClick={fillExample}>Rellenar con un ejemplo</Button>}
        </div>
      </>
    )
  } else if (selected && isImage) {
    form = (
      <>
        <p className="muted">Dibuja un dígito (0–9) con el ratón o el dedo. Trazo claro sobre fondo oscuro.</p>
        <DigitCanvas ref={canvasRef} onChange={() => setCanvasError(undefined)} />
        {canvasError && <small className="field__error" role="alert">{canvasError}</small>}
        <div className="actions" style={{ marginTop: 'var(--sp-3)' }}>
          <Button variant="primary" onClick={sendImage} disabled={predict.isPending}>
            {predict.isPending ? 'Prediciendo…' : 'Predecir'}
          </Button>
        </div>
      </>
    )
  } else if (selected && isText) {
    form = (
      <>
        <Field label="Texto" error={textError}>
          {(c) => (
            <textarea {...c} className="input textarea" rows={5} value={text}
              onChange={(e) => setText(e.target.value)} />
          )}
        </Field>
        <div className="actions" style={{ marginTop: 'var(--sp-3)' }}>
          <Button variant="primary" onClick={sendText} disabled={predict.isPending}>
            {predict.isPending ? 'Prediciendo…' : 'Predecir'}
          </Button>
          <Button onClick={fillText}>Rellenar con un ejemplo</Button>
        </div>
      </>
    )
  } else if (selected) {
    form = <p className="muted">Este tipo de entrada estará disponible en el siguiente paso.</p>
  }

  let body
  if (modelsQ.isPending) body = <Spinner />
  else if (!modelsQ.data) body = <ErrorState error={modelsQ.error} onRetry={() => modelsQ.refetch()} />
  else if (active.length === 0)
    body = <EmptyState title="No hay modelos activos">Entrena un modelo primero.</EmptyState>
  else
    body = (
      <Field label="Modelo activo">
        {(c) => (
          <select {...c} className="input" value={selected?.id ?? ''} onChange={(e) => choose(e.target.value)}>
            <option value="">Elige un modelo…</option>
            {active.map((m) => <option key={m.id} value={m.id}>{m.name} (v{m.version})</option>)}
          </select>
        )}
      </Field>
    )

  return (
    <>
      <PageHeader title="Inferencia" description="Prueba un modelo activo y mide la latencia." />
      <div className="stack">
        <Card title="Modelo">
          {body}
          {modelId && modelsQ.data && !selected && (
            <div className="notice">El modelo del enlace no existe.</div>
          )}
          {algorithm && <p className="muted">Algoritmo: {ALGORITHM_LABELS[algorithm]}</p>}
        </Card>

        {form && <Card title="Entrada">{form}</Card>}

        {predict.data && (
          <Card title="Resultado">
            <div className="metric">
              <div className="metric__value">
                {isImage ? <span style={{ fontSize: '64px' }}>{String(predict.data.prediction)}</span> : selected && agNewsClass(selected.name, predict.data.prediction)
                  ? `${agNewsClass(selected.name, predict.data.prediction)} (${predict.data.prediction})`
                  : typeof predict.data.prediction === 'number'
                  ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 4 }).format(predict.data.prediction)
                  : String(predict.data.prediction)}
              </div>
              <div className="metric__label">
                Predicción · latencia {predict.data.latencyMs.toFixed(1).replace('.', ',')} ms
              </div>
            </div>
            {selected && agNewsClass(selected.name, predict.data.prediction) && (
              <p className="muted">
                Nombre de clase según el mapeo estándar de AG News; no verificado contra el archivo del proyecto.
              </p>
            )}
          </Card>
        )}

        {err && (
          <div className="state state--error state--left" role="alert">
            <strong>La predicción no se realizó</strong>
            <p>{userMessage(err)}</p>
            {code === 'model_not_deployed' && selected && (
              <Link className="link-btn" to={`/models/${selected.id}`}>Ir a desplegar esta versión</Link>
            )}
          </div>
        )}
        <History items={history} />
        <StatsPanel />
      </div>
    </>
  )
}
