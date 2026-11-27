import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDataset } from '../../api/queries'
import type { Dataset } from '../../api/types'
import { Button } from '../../components/Button'
import { ErrorState } from '../../components/ErrorState'
import { Icon } from '../../components/Icon'
import { formatBytes, formatDate } from '../../lib/format'

type Props = { dataset: Dataset; onClose: () => void }

export function DatasetPanel({ dataset, onClose }: Props) {
  const navigate = useNavigate()
  const q = useDataset(dataset.id, dataset)
  const d = q.data ?? dataset

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <aside className="drawer" aria-label={`Detalle del dataset ${d.name}`}>
      <div className="drawer__head">
        <h2>{d.name}</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Cerrar panel">
          <Icon name="close" size={18} />
        </button>
      </div>

      {q.isError && <ErrorState error={q.error} onRetry={() => q.refetch()} />}

      <dl className="dl">
        <dt>Identificador</dt>
        <dd><code>{d.id}</code></dd>
        <dt>Ruta en el servidor</dt>
        <dd><code>{d.path}</code></dd>
        <dt>Formato</dt>
        <dd>{d.format}</dd>
        <dt>Tamaño</dt>
        <dd>{formatBytes(d.size_bytes)} ({d.size_bytes.toLocaleString('es-ES')} bytes)</dd>
        <dt>Registrado</dt>
        <dd>{formatDate(d.created_at)}</dd>
      </dl>

      <Button variant="primary" onClick={() => navigate(`/jobs/new?dataset=${d.id}`)}>
        Entrenar con este dataset
      </Button>
    </aside>
  )
}
