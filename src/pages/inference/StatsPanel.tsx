import { useInferenceStats, useModels } from '../../api/queries'
import type { LatencyBlock } from '../../api/types'
import { Card } from '../../components/Card'
import { ErrorState } from '../../components/ErrorState'
import { Spinner } from '../../components/Spinner'

const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const ms = (v: number | null) => (v === null ? '—' : `${nf.format(v)} ms`)

function rate(b: LatencyBlock) {
  return b.total > 0 ? `${nf.format((b.errors / b.total) * 100)} %` : '—'
}

export function StatsPanel() {
  const q = useInferenceStats()
  const modelsQ = useModels()
  const names = new Map((modelsQ.data ?? []).map((m) => [m.id, `${m.name} (v${m.version})`]))

  let body
  if (q.isPending) body = <Spinner />
  else if (!q.data) body = <ErrorState error={q.error} onRetry={() => q.refetch()} />
  else if (q.data.global.total === 0) body = <p className="muted">Sin peticiones todavía.</p>
  else {
    const g = q.data.global
    body = (
      <>
        <div className="metrics">
          <div className="metric"><div className="metric__value">{g.total}</div><div className="metric__label">Peticiones</div></div>
          <div className="metric"><div className="metric__value">{rate(g)}</div><div className="metric__label">Tasa de error</div></div>
          <div className="metric"><div className="metric__value">{ms(g.avg_latency_ms)}</div><div className="metric__label">Latencia media</div></div>
          <div className="metric"><div className="metric__value">{ms(g.p95_latency_ms)}</div><div className="metric__label">Latencia p95</div></div>
        </div>
        <h3 className="subhead">Por modelo</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th className="num">Total</th>
                <th className="num">Errores</th>
                <th className="num">Media</th>
                <th className="num">p95</th>
              </tr>
            </thead>
            <tbody>
              {q.data.by_model.map((m) => (
                <tr key={m.model_id}>
                  <td>{names.get(m.model_id) ?? <code>{m.model_id.slice(0, 8)}</code>}</td>
                  <td className="num">{m.total}</td>
                  <td className="num">{m.errors}</td>
                  <td className="num">{ms(m.avg_latency_ms)}</td>
                  <td className="num">{ms(m.p95_latency_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  }
  return <Card title="Estadísticas de inferencia">{body}</Card>
}
