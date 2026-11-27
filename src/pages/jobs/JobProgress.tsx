import type { JobStatus } from '../../api/types'
import { Icon, type IconName } from '../../components/Icon'

type Step = { label: string; icon: IconName; state: 'done' | 'current' | 'todo' | 'failed' }

function buildSteps(status: JobStatus): Step[] {
  const order = { PENDING: 0, RUNNING: 1, SUCCEEDED: 2, FAILED: 2 }[status]
  const last: Step =
    status === 'FAILED'
      ? { label: 'Fallido', icon: 'cross', state: 'failed' }
      : { label: 'Completado', icon: 'check', state: status === 'SUCCEEDED' ? 'done' : 'todo' }
  return [
    { label: 'Pendiente', icon: 'clock', state: order > 0 ? 'done' : 'current' },
    { label: 'En ejecución', icon: 'spinner', state: order > 1 ? 'done' : order === 1 ? 'current' : 'todo' },
    last,
  ]
}

function iconFor(s: Step): IconName {
  return s.state === 'done' ? 'check' : s.icon
}

export function JobProgress({ status }: { status: JobStatus }) {
  return (
    <ol className="progress" aria-label="Progreso del entrenamiento">
      {buildSteps(status).map((s) => (
        <li key={s.label} className={`progress__step progress__step--${s.state}`}>
          <Icon name={iconFor(s)} size={18} />
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  )
}
