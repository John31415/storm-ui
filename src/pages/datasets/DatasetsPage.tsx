import { useCallback, useMemo, useState } from 'react'
import { useDatasets } from '../../api/queries'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { ErrorState } from '../../components/ErrorState'
import { PageHeader } from '../../components/PageHeader'
import { Spinner } from '../../components/Spinner'
import { formatBytes, formatDate } from '../../lib/format'
import { DatasetPanel } from './DatasetPanel'

export default function DatasetsPage() {
  const q = useDatasets()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const close = useCallback(() => setSelectedId(null), [])

  // El backend ordena del más antiguo al más reciente; aquí se invierte.
  const rows = useMemo(
    () => (q.data ? [...q.data].sort((a, b) => b.created_at.localeCompare(a.created_at)) : []),
    [q.data],
  )
  const selected = rows.find((r) => r.id === selectedId) ?? null

  let body
  if (q.isPending) body = <Spinner />
  else if (!q.data) body = <ErrorState error={q.error} onRetry={() => q.refetch()} />
  else if (rows.length === 0)
    body = <EmptyState title="Aún no hay datasets">Cuando registres uno aparecerá aquí.</EmptyState>
  else
    body = (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Formato</th>
              <th className="num">Tamaño</th>
              <th>Ruta</th>
              <th>Registrado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr
                key={d.id}
                className={d.id === selectedId ? 'is-selected' : undefined}
                onClick={() => setSelectedId(d.id)}
              >
                <td>
                  <button className="link-btn" onClick={() => setSelectedId(d.id)}>
                    {d.name}
                  </button>
                </td>
                <td>{d.format}</td>
                <td className="num">{formatBytes(d.size_bytes)}</td>
                <td><code>{d.path}</code></td>
                <td>{formatDate(d.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )

  return (
    <>
      <PageHeader
        title="Datasets"
        description="Archivos ya presentes en el servidor y registrados en STORM."
      />
      <Card>{body}</Card>
      {selected && <DatasetPanel dataset={selected} onClose={close} />}
    </>
  )
}
