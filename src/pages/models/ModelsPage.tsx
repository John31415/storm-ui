import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useModels } from '../../api/queries'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { Icon } from '../../components/Icon'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { formatDate } from '../../lib/format'
import { ALGORITHM_LABELS } from '../../lib/jobs'
import { algorithmOf, groupByName, modelMetric } from '../../lib/models'

function ActiveBadge() {
  return (
    <span className="badge" style={{ ['--badge-color' as string]: 'var(--accent)' }}>
      <Icon name="dot" size={14} />
      <span>Activo</span>
    </span>
  )
}

export default function ModelsPage() {
  const q = useModels()
  const navigate = useNavigate()
  const groups = useMemo(() => (q.data ? groupByName(q.data) : []), [q.data])
  const [open, setOpen] = useState<Set<string>>(new Set())

  function toggle(name: string, isOpen: boolean) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (isOpen) next.add(name)
      else next.delete(name)
      return next
    })
  }

  let body
  if (q.isPending) body = <Spinner />
  else if (!q.data) body = <ErrorState error={q.error} onRetry={() => q.refetch()} />
  else if (groups.length === 0)
    body = (
      <EmptyState title="Aún no hay modelos">
        Aparecen cuando un entrenamiento termina con éxito.
      </EmptyState>
    )
  else
    body = (
      <div className="stack">
        {groups.map((g) => {
          const algo = algorithmOf(g.name)
          const active = g.versions.find((v) => v.is_active)
          return (
            <Card key={g.name}>
              <details
                className="group"
                open={open.has(g.name)}
                onToggle={(e) => toggle(g.name, e.currentTarget.open)}
              >
                <summary className="group__head">
                  <span className="group__title">{g.name}</span>
                  <span className="muted">
                    {algo ? ALGORITHM_LABELS[algo] : 'Algoritmo desconocido'}
                  </span>
                  <span className="muted">
                    {g.versions.length} {g.versions.length === 1 ? 'versión' : 'versiones'}
                  </span>
                  {active ? (
                    <span className="group__active">
                      <ActiveBadge />
                      <span className="muted">v{active.version} · {modelMetric(active)}</span>
                    </span>
                  ) : (
                    <span className="muted">Sin versión activa</span>
                  )}
                </summary>
                <div className="table-wrap group__body">
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="num">Versión</th>
                        <th>Estado</th>
                        <th>Creado</th>
                        <th className="num">Métrica</th>
                        <th>Job de origen</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.versions.map((m) => (
                        <tr key={m.id} onClick={() => navigate(`/models/${m.id}`)}>
                          <td className="num">
                            <Link className="link-btn" to={`/models/${m.id}`}>v{m.version}</Link>
                          </td>
                          <td>{m.is_active && <ActiveBadge />}</td>
                          <td>{formatDate(m.created_at)}</td>
                          <td className="num">{modelMetric(m)}</td>
                          <td>
                            <Link
                              className="link-btn"
                              to={`/jobs/${m.job_id}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              Ver job
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </Card>
          )
        })}
      </div>
    )

  return (
    <>
      <div className="page-head-row">
        <PageHeader
          title="Modelos"
          description="Versiones de cada modelo. Cada entrenamiento nuevo con el mismo nombre crea una versión y la activa."
        />
        {groups.length > 0 && (
          <div className="actions">
            <Button onClick={() => setOpen(new Set(groups.map((g) => g.name)))}>Expandir todo</Button>
            <Button onClick={() => setOpen(new Set())}>Plegar todo</Button>
          </div>
        )}
      </div>
      {body}
    </>
  )
}
