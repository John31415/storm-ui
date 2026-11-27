import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useInferenceStats, useJobs, useModels, useWorkers } from '../../api/queries'
import { Card } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate } from '../../lib/format'
import { groupWorkers } from '../../lib/cluster'
import { ALGORITHM_LABELS, JOB_STATUSES, primaryMetric } from '../../lib/jobs'

const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const ms = (v: number | null | undefined) => (v == null ? '—' : `${nf.format(v)} ms`)

function Metric({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="metric">
      <div className="metric__value">{value}</div>
      <div className="metric__label">{label}</div>
    </div>
  )
}

export default function OverviewPage() {
  const workersQ = useWorkers()
  const jobsQ = useJobs()
  const modelsQ = useModels()
  const statsQ = useInferenceStats()

  const alive = useMemo(
    () => (workersQ.data ? groupWorkers(workersQ.data).filter((g) => g.alive) : null),
    [workersQ.data],
  )
  const cpus = alive ? alive.reduce((a, g) => a + (g.alive?.cpus_total ?? 0), 0) : null

  const jobs = jobsQ.data
  const counts = (s: string) => (jobs ? jobs.filter((j) => j.status === s).length : '—')
  const latest = useMemo(
    () => (jobs ? [...jobs].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8) : []),
    [jobs],
  )

  const activeModels = modelsQ.data ? modelsQ.data.filter((m) => m.is_active).length : '—'
  const g = statsQ.data?.global
  const errRate = g && g.total > 0 ? `${nf.format((g.errors / g.total) * 100)} %` : '—'

  return (
    <>
      <PageHeader title="Resumen" description="Vista general del sistema." />
      <div className="stack">
        <Card title="Clúster">
          <div className="metrics">
            <Metric value={alive ? alive.length : '—'} label="Workers vivos" />
            <Metric value={cpus ?? '—'} label="CPUs totales" />
            <Metric value={activeModels} label="Modelos activos" />
          </div>
        </Card>

        <Card title="Entrenamientos por estado">
          <div className="metrics">
            {JOB_STATUSES.map((s) => (
              <div className="metric" key={s}>
                <div className="metric__value">{counts(s)}</div>
                <div className="metric__label"><StatusBadge status={s} /></div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Inferencia">
          <div className="metrics">
            <Metric value={g ? g.total : '—'} label="Peticiones" />
            <Metric value={errRate} label="Tasa de error" />
            <Metric value={ms(g?.avg_latency_ms)} label="Latencia media" />
            <Metric value={ms(g?.p95_latency_ms)} label="Latencia p95" />
          </div>
          {g && g.total === 0 && <p className="muted">Sin peticiones todavía.</p>}
        </Card>

        <Card
          title="Últimos entrenamientos"
          actions={<Link className="link-btn" to="/jobs">Ver todos</Link>}
        >
          {latest.length === 0 ? (
            <p className="muted">Aún no hay entrenamientos.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Estado</th>
                    <th>Algoritmo</th>
                    <th>Creado</th>
                    <th className="num">Métrica</th>
                  </tr>
                </thead>
                <tbody>
                  {latest.map((j) => {
                    const m = primaryMetric(j)
                    return (
                      <tr key={j.id}>
                        <td><StatusBadge status={j.status} /></td>
                        <td>
                          <Link className="link-btn" to={`/jobs/${j.id}`}>{ALGORITHM_LABELS[j.algorithm]}</Link>
                        </td>
                        <td>{formatDate(j.created_at)}</td>
                        <td className="num">{m ? `${m.label} ${m.value}` : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Accesos rápidos">
          <div className="actions">
            <Link className="btn" to="/datasets">Registrar dataset</Link>
            <Link className="btn btn--primary" to="/jobs/new">Nuevo entrenamiento</Link>
            <Link className="btn" to="/inference">Probar un modelo</Link>
          </div>
        </Card>
      </div>
    </>
  )
}
