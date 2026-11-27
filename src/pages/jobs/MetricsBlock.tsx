import type { Job } from '../../api/types'
import { METRIC_LABELS, formatMetric, jobWorker } from '../../lib/jobs'

function ClusterBars({ sizes }: { sizes: number[] }) {
  const max = Math.max(...sizes, 1)
  const total = sizes.reduce((a, b) => a + b, 0) || 1
  return (
    <div className="bars" aria-label="Tamaños de cluster">
      {sizes.map((n, i) => (
        <div className="bars__row" key={i}>
          <span>Cluster {i}</span>
          <div className="bars__track">
            <div className="bars__fill" style={{ width: `${(n / max) * 100}%` }} />
          </div>
          <span className="num">
            {n.toLocaleString('es-ES')} ({((n / total) * 100).toFixed(1).replace('.', ',')} %)
          </span>
        </div>
      ))}
    </div>
  )
}

export function MetricsBlock({ job }: { job: Job }) {
  const m = job.metrics
  if (!m) return null
  const worker = jobWorker(job)
  const dropped = typeof m.rows_dropped === 'number' ? m.rows_dropped : 0
  const sizes = Array.isArray(m.cluster_sizes) ? (m.cluster_sizes as number[]) : null
  const features = Array.isArray(m.features) ? (m.features as string[]) : null

  return (
    <>
      <div className="metrics">
        {METRIC_LABELS[job.algorithm].map(({ key, label, digits }) => (
          <div className="metric" key={key}>
            <div className="metric__value">{formatMetric(m[key], digits)}</div>
            <div className="metric__label">{label}</div>
          </div>
        ))}
      </div>

      {dropped > 0 && (
        <div className="notice">
          Se descartaron {dropped.toLocaleString('es-ES')} filas con valores no numéricos o faltantes.
        </div>
      )}

      {sizes && (
        <>
          <h3 className="subhead">Tamaños de cluster</h3>
          <ClusterBars sizes={sizes} />
        </>
      )}

      {features && (
        <>
          <h3 className="subhead">Variables usadas</h3>
          <div className="chips">
            {features.map((f) => <span className="chip chip--static" key={f}>{f}</span>)}
          </div>
        </>
      )}

      <p className="muted">Ejecutado por: <strong>{worker ?? 'no registrado'}</strong></p>
    </>
  )
}
