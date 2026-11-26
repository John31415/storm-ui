import { useConnection, type ConnState } from '../api/useConnection'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { useTheme } from '../theme/useTheme'

const labels: Record<ConnState, string> = {
  checking: 'Comprobando conexión…',
  connected: 'Conectado',
  degraded: 'Clúster degradado',
  offline: 'Sin conexión con la API',
}

const colors: Record<ConnState, string> = {
  checking: 'var(--text-2)',
  connected: 'var(--blue)',
  degraded: 'var(--gold)',
  offline: 'var(--red)',
}

export function Topbar() {
  const { theme, toggleTheme } = useTheme()
  const { state } = useConnection()
  const isDark = theme === 'dark'

  return (
    <div className="topbar">
      <div className="conn" role="status" aria-live="polite">
        <span className="conn__dot" style={{ background: colors[state] }} aria-hidden="true" />
        <span>{labels[state]}</span>
      </div>
      <Button onClick={toggleTheme}>
        <Icon name={isDark ? 'sun' : 'moon'} size={18} />
        <span>{isDark ? 'Tema claro' : 'Tema oscuro'}</span>
      </Button>
    </div>
  )
}
