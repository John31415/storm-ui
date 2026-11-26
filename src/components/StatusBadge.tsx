import { Icon, type IconName } from './Icon'

export type Status = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'ALIVE' | 'DEAD'

const config: Record<Status, { label: string; icon: IconName; token: string }> = {
  PENDING: { label: 'Pendiente', icon: 'clock', token: 'status-pending' },
  RUNNING: { label: 'En ejecución', icon: 'spinner', token: 'status-running' },
  SUCCEEDED: { label: 'Completado', icon: 'check', token: 'status-ok' },
  FAILED: { label: 'Fallido', icon: 'cross', token: 'status-failed' },
  ALIVE: { label: 'Activo', icon: 'dot', token: 'status-running' },
  DEAD: { label: 'Caído', icon: 'dot-empty', token: 'status-dead' },
}

export function StatusBadge({ status }: { status: Status }) {
  const c = config[status]
  return (
    <span
      className={`badge${status === 'RUNNING' ? ' badge--spin' : ''}`}
      style={{ ['--badge-color' as string]: `var(--${c.token})` }}
    >
      <Icon name={c.icon} size={14} />
      <span>{c.label}</span>
    </span>
  )
}
