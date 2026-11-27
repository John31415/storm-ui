import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDeployModel, useJob, useModel, useModels } from '../../api/queries'
import { ApiError, userMessage } from '../../api/errors'
import type { Job } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ErrorState } from '../../components/ErrorState'
import { Icon } from '../../components/Icon'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { formatDate } from '../../lib/format'
import { ALGORITHM_LABELS } from '../../lib/jobs'
import { algorithmOf, modelMetric } from '../../lib/models'
import { MetricsBlock } from '../jobs/MetricsBlock'
import { DeployDialog } from './DeployDialog'

export default function ModelDetailPage() {
  const { id = '' } = useParams()
  const q = useModel(id)
  const allQ = useModels()
  const deploy = useDeployModel()
  const notify = useToast()
  const [confirming, setConfirming] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  const model = q.data
  const bySuffix = model ? algorithmOf(model.name) : null
  // Fallback: si el sufijo no sirve, se consulta el job de origen.
  const jobQ = useJob(model && !bySuffix ? model.job_id : '')
  const algorithm = bySuffix ?? jobQ.data?.algorithm ?? null

  const versions = useMemo(
    () =>
      model && allQ.data
        ? allQ.data.filter((m) => m.name === model.name).sort((a, b) => b.version - a.version)
        : [],
    [model, allQ.data],
  )
  const current = versions.find((v) => v.is_active)

  if (q.isPending) return <Spinner />
  if (!model) return <ErrorState error={q.error} onRetry={() => q.refetch()} />

  // Con la lista de modelos fresca, el estado activo sale de ahí; si no, del propio modelo.
  const isActive = allQ.data ? (versions.find((v) => v.id === model.id)?.is_active ?? model.is_active) : model.is_active
  const rollback = !!current && model.version < current.version

  function confirm() {
    setUnavailable(false)
    deploy.mutate(model!.id, {
      onSuccess: () => {
        setConfirming(false)
        notify('success', `Versión ${model!.version} desplegada.`)
        q.refetch()
      },
      onError: (err) => {
        setConfirming(false)
        if (err instanceof ApiError && err.code === 'model_artifact_unavailable') setUnavailable(true)
        else notify('error', userMessage(err))
      },
    })
  }

  const pseudoJob = algorithm
    ? ({ algorithm, metrics: model.metrics, status: 'SUCCEEDED' } as unknown as Job)
    : null

  return (
    <>
      <PageHeader
        title={model.name}
        description={`Versión ${model.version}${algorithm ? ` · ${ALGORITHM_LABELS[algorithm]}` : ''}`}
      />
      <div className="stack">
        <Card>
          <div className="job-head">
            {isActive ? (
              <span className="badge" style={{ ['--badge-color' as string]: 'var(--accent)' }}>
                <Icon name="dot" size={14} />
                <span>Activo</span>
              </span>
            ) : (
              <span className="badge" style={{ ['--badge-color' as string]: 'var(--status-dead)' }}>
                <Icon name="dot-empty" size={14} />
                <span>Inactivo</span>
              </span>
            )}
            <span className="muted">Creado {formatDate(model.created_at)}</span>
          </div>

          <div className="actions">
            <Button
              variant="primary"
              disabled={isActive || deploy.isPending}
              onClick={() => setConfirming(true)}
            >
              {isActive ? 'Versión activa' : rollback ? 'Volver a esta versión' : 'Desplegar esta versión'}
            </Button>
            {isActive ? (
              <Link className="btn" to={`/inference/${model.id}`}>Probar inferencia</Link>
            ) : (
              <Button disabled>Probar inferencia</Button>
            )}
            <Link className="btn" to={`/jobs/${model.job_id}`}>Ver job de origen</Link>
          </div>

          {!isActive && (
            <p className="muted" style={{ marginTop: 'var(--sp-2)' }}>
              Solo se puede hacer inferencia con la versión activa. Despliega esta versión para usarla.
            </p>
          )}

          {unavailable && (
            <div className="state state--error state--left" role="alert" style={{ marginTop: 'var(--sp-3)' }}>
              <strong>El archivo del modelo no está disponible</strong>
              <p>
                {userMessage(deploy.error)} La versión activa no cambió
                {current ? ` (sigue siendo la v${current.version}).` : '.'}
              </p>
            </div>
          )}
        </Card>

        <Card title="Métricas">
          {pseudoJob ? (
            <MetricsBlock job={pseudoJob} />
          ) : jobQ.isPending && !bySuffix ? (
            <Spinner />
          ) : (
            <p className="muted">No se pudo determinar el algoritmo de este modelo.</p>
          )}
        </Card>

        <Card title="Versiones de este modelo">
          {allQ.isPending ? (
            <Spinner />
          ) : (
            <div className="table-wrap group__body">
              <table className="table">
                <thead>
                  <tr>
                    <th className="num">Versión</th>
                    <th>Estado</th>
                    <th>Creado</th>
                    <th className="num">Métrica</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map((v) => (
                    <tr key={v.id} className={v.id === model.id ? 'is-selected' : undefined}>
                      <td className="num">
                        <Link className="link-btn" to={`/models/${v.id}`}>v{v.version}</Link>
                      </td>
                      <td>{v.is_active ? 'Activo' : '—'}</td>
                      <td>{formatDate(v.created_at)}</td>
                      <td className="num">{modelMetric(v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="notice">
          Cada entrenamiento nuevo con el mismo nombre crea una versión nueva y la activa automáticamente.
        </div>
        <Link to="/models" className="link-btn">← Volver a modelos</Link>
      </div>

      <DeployDialog
        open={confirming}
        rollback={rollback}
        pending={deploy.isPending}
        onConfirm={confirm}
        onClose={() => setConfirming(false)}
      />
    </>
  )
}
