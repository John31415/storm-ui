import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { useTheme } from '../theme/useTheme'

export function Topbar() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div className="topbar">
      {/* Provisional: el indicador real llega en el Hito 2 */}
      <div className="conn" role="status">
        <span className="conn__dot" aria-hidden="true" />
        <span>Conexión: sin comprobar</span>
      </div>
      <Button onClick={toggleTheme}>
        <Icon name={isDark ? 'sun' : 'moon'} size={18} />
        <span>{isDark ? 'Tema claro' : 'Tema oscuro'}</span>
      </Button>
    </div>
  )
}
