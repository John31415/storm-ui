import { useMemo, useState } from 'react'
import type { WorkerInfo } from '../../api/types'
import { useConnection } from '../../api/useConnection'
import { useJobs, useWorkers } from '../../api/queries'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { StatusBadge } from '../../components/StatusBadge'
import { RAY_DASHBOARD_URL } from '../../config'
import { aliveHostnames, groupWorkers, jobsPerWorker } from '../../lib/cluster'

type ClusterEvent = { id: string; at: string; text: string; kind: 'down' | 'up' }

const CONN_LABELS = {
  checking: 'Comprobando…',
  connected: 'Conectado',
  degraded: 'Clúster degradado',
  offline: 'Sin conexión con la API',
} as const

export default function ClusterPage() {
  const workersQ = useWorkers(3_000)
  const jobsQ = useJobs()
  const { state } = useConnection()
  const [events, setEvents] = useState<ClusterEvent[]>([])

  // Detecta transiciones comparando los hostnames vivos entre sondeos.
  // Se hace durante el render (patrón de React para ajustar estado ante datos nuevos).
  const [seen, setSeen] = useState<WorkerInfo[] | null>(null)
  const [polls, setPolls] = useState(0)
  if (workersQ.data && workersQ.data !== seen) {
    if (seen) {
      const before = aliveHostnames(seen)
      const now = aliveHostnames(workersQ.data)
      const at = new Date().toLocaleTimeString('es-ES')
      const added: ClusterEvent[] = []
      for (const h of before)
        if (!now.has(h)) added.push({ id: `${polls}-${h}-down`, at, text: `${h} pasó a DEAD`, kind: 'down' })
      for (const h of now)
        if (!before.has(h)) added.push({ id: `${polls}-${h}-up`, at, text: `${h} se recuperó (ALIVE)`, kind: 'up' })
      if (added.length > 0) setEvents((e) => [...added.reverse(), ...e].slice(0, 30))
    }
    setSeen(workersQ.data)
    setPolls(polls + 1)
  }

  const groups = useMemo(() => (workersQ.data ? groupWorkers(workersQ.data) : []), [workersQ.data])
  const alive = groups.filter((g) => g.alive)
  const down = groups.filter((g) => g.deadCount > 0)
  const cpus = alive.reduce((a, g) => a + (g.alive?.cpus_total ?? 0), 0)
  const running = (jobsQ.data ?? []).filter((j) => j.status === 'RUNNING').length
  const perWorker = useMemo(() => jobsPerWorker(jobsQ.data ?? []), [jobsQ.data])
  const max = Math.max(...perWorker.map((p) => p.count), 1)

  if (workersQ.isPending) return <Spinner />
  if (!workersQ.data) return <ErrorState error={workersQ.error} onRetry={() => workersQ.refetch()} />

  return (
    <>
      <div className="page-head-row">
        <PageHeader title="Clúster" description="Workers, su estado y el reparto de la carga." />
        {RAY_DASHBOARD_URL && (
          <a className="btn" href={RAY_DASHBOARD_URL} target="_blank" rel="noreferrer">
            Dashboard de Ray ↗
          </a>
        )}
      </div>

      <div className="stack">
        <div className="metrics">
          <div className="metric"><div className="metric__value">{alive.length}</div><div className="metric__label">Workers vivos</div></div>
          <div className="metric"><div className="metric__value">{cpus}</div><div className="metric__label">CPUs vivas</div></div>
          <div className="metric"><div className="metric__value">{running}</div><div className="metric__label">Jobs en ejecución</div></div>
          <div className="metric"><div className="metric__value metric__value--sm">{CONN_LABELS[state]}</div><div className="metric__label">Estado de la API</div></div>
        </div>

        <Card title="Workers">
          {alive.length === 0 ? (
            <EmptyState title="Ningún worker vivo">El clúster está degradado o arrancando.</EmptyState>
          ) : (
            <div className="algo-grid">
              {alive.map((g) => (
                <div className="worker" key={g.hostname}>
                  <strong>{g.hostname}</strong>
                  <StatusBadge status="ALIVE" />
                  <span className="muted">{g.alive?.cpus_total} CPUs</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Registro de nodos caídos">
          {down.length === 0 ? (
            <p className="muted">Sin registros de nodos caídos.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Worker</th><th>Estado actual</th><th className="num">Registros caídos</th></tr></thead>
                <tbody>
                  {down.map((g) => (
                    <tr key={g.hostname}>
                      <td>{g.hostname}</td>
                      <td><StatusBadge status={g.alive ? 'ALIVE' : 'DEAD'} /></td>
                      <td className="num">{g.deadCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Eventos de la sesión">
          {events.length === 0 ? (
            <p className="muted">Sin cambios desde que abriste la página.</p>
          ) : (
            <ul className="events">
              {events.map((e) => (
                <li key={e.id} className={`events__item events__item--${e.kind}`}>
                  <span className="muted">{e.at}</span> {e.text}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Jobs completados por worker">
          {perWorker.length === 0 ? (
            <p className="muted">Aún no hay jobs completados con worker registrado.</p>
          ) : (
            <div className="bars">
              {perWorker.map((p) => (
                <div className="bars__row" key={p.worker}>
                  <span>{p.worker}</span>
                  <div className="bars__track"><div className="bars__fill" style={{ width: `${(p.count / max) * 100}%` }} /></div>
                  <span className="num">{p.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
