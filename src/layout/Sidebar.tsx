import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { Logo } from '../components/Logo'
import { API_BASE, APP_VERSION } from '../config'

const items: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Resumen', icon: 'overview', end: true },
  { to: '/datasets', label: 'Datasets', icon: 'datasets' },
  { to: '/jobs', label: 'Entrenamientos', icon: 'jobs' },
  { to: '/models', label: 'Modelos', icon: 'models' },
  { to: '/inference', label: 'Inferencia', icon: 'inference' },
  { to: '/cluster', label: 'Clúster', icon: 'cluster' },
]

export function Sidebar() {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="sidebar__nav" aria-label="Navegación principal">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) => 'nav-item' + (isActive ? ' nav-item--active' : '')}
          >
            <Icon name={it.icon} />
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="info-panel">
        <div>Versión {APP_VERSION}</div>
        <div>API: <code>{API_BASE}</code></div>
      </div>
    </aside>
  )
}
