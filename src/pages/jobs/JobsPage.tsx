import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDatasets, useJobs } from '../../api/queries'
import type { Algorithm, JobStatus } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Field } from '../../components/Field'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate } from '../../lib/format'
import {
  ALGORITHMS, ALGORITHM_LABELS, JOB_STATUSES, isTerminal, jobWorker, primaryMetric,
} from '../../lib/jobs'

const STATUS_LABELS: Record<JobStatus, string> = {
  PENDING: 'Pendiente',
  RUNNING: 'En ejecución',
  SUCCEEDED: 'Completado',
  FAILED: 'Fallido',
}

export default function JobsPage() {
  const jobsQ = useJobs()
  const datasetsQ = useDatasets()
  const navigate = useNavigate()
  const [status, setStatus] = useState<JobStatus | ''>('')
  const [algorithm, setAlgorithm] = useState<Algorithm | ''>('')

  const datasetNames = useMemo(
    () => new Map((datasetsQ.data ?? []).map((d) => [d.id, d.name])),
    [datasetsQ.data],
  )

  // El backend ordena del más antiguo al más reciente; aquí se invierte.
  const all = useMemo(
    () => (jobsQ.data ? [...jobsQ.data].sort((a, b) => b.created_at.localeCompare(a.created_at)) : []),
    [jobsQ.data],
  )
  const rows = all.filter(
    (j) => (!status || j.status === status) && (!algorithm || j.algorithm === algorithm),
  )
  const active = all.some((j) => !isTerminal(j.status))

  let body
  if (jobsQ.isPending) body = <Spinner />
  else if (!jobsQ.data) body = <ErrorState error={jobsQ.error} onRetry={() => jobsQ.refetch()} />
  else if (all.length === 0) body = <EmptyState title="Aún no hay entrenamientos" />
  else if (rows.length === 0)
    body = <EmptyState title="Ningún entrenamiento coincide con los filtros" />
  else
    body = (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Estado</th>
              <th>Algoritmo</th>
              <th>Dataset</th>
              <th>Creado</th>
              <th className="num">Métrica</th>
              <th>Worker</th>
              <th>Modelo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((j) => {
              const m = primaryMetric(j)
              const worker = jobWorker(j)
              return (
                <tr key={j.id} onClick={() => navigate(`/jobs/${j.id}`)}>
                  <td><StatusBadge status={j.status} /></td>
                  <td>
                    <Link className="link-btn" to={`/jobs/${j.id}`}>
                      {ALGORITHM_LABELS[j.algorithm]}
                    </Link>
                  </td>
                  <td>{datasetNames.get(j.dataset_id) ?? <code>{j.dataset_id.slice(0, 8)}</code>}</td>
                  <td>{formatDate(j.created_at)}</td>
                  <td className="num">{m ? `${m.label} ${m.value}` : '—'}</td>
                  <td>{worker ?? '—'}</td>
                  <td>
                    {j.model_id ? (
                      <Link
                        className="link-btn"
                        to={`/models/${j.model_id}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        Ver modelo
                      </Link>
                    ) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )

  return (
    <>
      <div className="page-head-row">
        <PageHeader
          title="Entrenamientos"
          description="Jobs de entrenamiento y su estado en el clúster."
        />
        <Button variant="primary" onClick={() => navigate('/jobs/new')}>
          Nuevo entrenamiento
        </Button>
      </div>
      <Card>
        <div className="filters">
          <Field label="Estado">
            {(c) => (
              <select {...c} className="input" value={status}
                onChange={(e) => setStatus(e.target.value as JobStatus | '')}>
                <option value="">Todos</option>
                {JOB_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            )}
          </Field>
          <Field label="Algoritmo">
            {(c) => (
              <select {...c} className="input" value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as Algorithm | '')}>
                <option value="">Todos</option>
                {ALGORITHMS.map((a) => <option key={a} value={a}>{ALGORITHM_LABELS[a]}</option>)}
              </select>
            )}
          </Field>
          <div className="filters__info">
            {jobsQ.data && <span>{rows.length} de {all.length}</span>}
            {active && <span>Actualizando cada 4 s…</span>}
          </div>
        </div>
        {body}
      </Card>
    </>
  )
}
