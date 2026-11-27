import { Icon } from './Icon'

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="state spinner" role="status">
      <Icon name="spinner" size={22} />
      <span>{label}</span>
    </div>
  )
}
