import { Button } from './components/Button'
import { Card } from './components/Card'
import { PageHeader } from './components/PageHeader'
import { StatusBadge, type Status } from './components/StatusBadge'

const statuses: Status[] = ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'ALIVE', 'DEAD']

export default function PruebaComponentes() {
  return (
    <>
      <PageHeader title="Prueba de componentes" description="Página provisional." />
      <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
        <Card title="Botones">
          <div style={{ display: 'flex', gap: 'var(--sp-2)', flexWrap: 'wrap' }}>
            <Button variant="primary">Primario</Button>
            <Button>Ghost</Button>
            <Button variant="danger">Peligro</Button>
            <Button variant="primary" disabled>Deshabilitado</Button>
          </div>
        </Card>
        <Card title="Insignias de estado">
          <div style={{ display: 'flex', gap: 'var(--sp-2)', flexWrap: 'wrap' }}>
            {statuses.map((s) => <StatusBadge key={s} status={s} />)}
          </div>
        </Card>
      </div>
    </>
  )
}
