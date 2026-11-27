import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDatasets, useJob } from '../../api/queries'
import { Card } from '../../components/Card'
import { ErrorState } from '../../components/ErrorState'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate } from '../../lib/format'
import {
  ALGORITHM_LABELS, errorSummary, formatElapsed, isTerminal, splitParams, stripAnsi,
} from '../../lib/jobs'
import { JobProgress } from './JobProgress'
import { MetricsBlock } from './MetricsBlock'

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [active])
  return now
}

export default function JobDetailPage() {
  const { id = '' } = useParams()
  const q = useJob(id)
  const datasetsQ = useDatasets()
  const job = q.data
  const running = !!job && !isTerminal(job.status)
  const now = useNow(running)

  if (q.isPending) return <Spinner />
  if (!job) return <ErrorState error={q.error} onRetry={() => q.refetch()} />

  const dataset = datasetsQ.data?.find((d) => d.id === job.dataset_id)
  const { target, rest } = splitParams(job.params)
  const restEntries = Object.entries(rest)
  const elapsed = now - new Date(job.created_at).getTime()

  return (
    <>
      <PageHeader
        title={ALGORITHM_LABELS[job.algorithm]}
        description={`Entrenamiento ${job.id}`}
      />
      <div className="stack">
        <Card>
          <div className="job-head">
            <div className="job-head__status"><StatusBadge status={job.status} /></div>
            {running && <span className="muted">Transcurrido: {formatElapsed(elapsed)}</span>}
            {q.isError && <span className="muted">Sin conexión; mostrando el último estado.</span>}
          </div>
          <JobProgress status={job.status} />
          <dl className="dl">
            <dt>Dataset</dt>
            <dd>{dataset?.name ?? <code>{job.dataset_id}</code>}</dd>
            <dt>Creado</dt>
            <dd>{formatDate(job.created_at)}</dd>
            <dt>Target</dt>
            <dd>{target ?? 'No aplica'}</dd>
            <dt>Parámetros</dt>
            <dd>
              {restEntries.length === 0
                ? 'Valores por defecto'
                : restEntries.map(([k, v]) => (
                    <div key={k}><code>{k}</code>: {JSON.stringify(v)}</div>
                  ))}
            </dd>
          </dl>
        </Card>

        {job.status === 'SUCCEEDED' && (
          <Card
            title="Resultados"
            actions={
              job.model_id && (
                <div className="actions">
                  <Link className="btn" to={`/models/${job.model_id}`}>Ver modelo</Link>
                  <Link className="btn btn--primary" to={`/inference/${job.model_id}`}>
                    Probar inferencia
                  </Link>
                </div>
              )
            }
          >
            <MetricsBlock job={job} />
          </Card>
        )}

        {job.status === 'FAILED' && (
          <div className="state state--error state--left" role="alert">
            <strong>El entrenamiento falló</strong>
            <p>{job.error ? errorSummary(stripAnsi(job.error)) : 'Sin detalle del error.'}</p>
            {job.error && (
              <details>
                <summary>Ver el error completo</summary>
                <pre className="pre">{stripAnsi(job.error)}</pre>
              </details>
            )}
          </div>
        )}

        <Link to="/jobs" className="link-btn">← Volver a entrenamientos</Link>
      </div>
    </>
  )
}
