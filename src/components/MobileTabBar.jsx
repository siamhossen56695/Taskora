import { useApp } from '../context/AppContext.jsx'
import { counts } from '../lib/tasks.js'
import Icon from './Icon.jsx'

const NAV = [
  { id: 'today', label: 'Today', icon: 'sun' },
  { id: 'upcoming', label: 'Upcoming', icon: 'calendar' },
  { id: 'completed', label: 'Done', icon: 'check-circle' },
]

export default function MobileTabBar() {
  const { view, setView, tasks } = useApp()
  const c = counts(tasks)
  return (
    <nav className="tabbar" aria-label="Views">
      {NAV.map((n) => (
        <button
          key={n.id}
          className={`tab${view === n.id ? ' is-active' : ''}`}
          onClick={() => setView(n.id)}
          aria-current={view === n.id ? 'page' : undefined}
        >
          <span className="tab-icon">
            <Icon name={n.icon} size={22} />
            {c[n.id] > 0 && <span className="tab-badge">{c[n.id] > 99 ? '99+' : c[n.id]}</span>}
          </span>
          <span className="tab-label">{n.label}</span>
        </button>
      ))}
    </nav>
  )
}
