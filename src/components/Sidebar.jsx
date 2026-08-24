import { useApp } from '../context/AppContext.jsx'
import { counts } from '../lib/tasks.js'
import Icon from './Icon.jsx'
import PriorityFilter from './PriorityFilter.jsx'

const NAV = [
  { id: 'today', label: 'Today', icon: 'sun' },
  { id: 'upcoming', label: 'Upcoming', icon: 'calendar' },
  { id: 'completed', label: 'Completed', icon: 'check-circle' },
]

export default function Sidebar() {
  const { view, setView, tasks } = useApp()
  const c = counts(tasks)
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Icon name="logo" size={21} strokeWidth={1.9} />
        </span>
        <span className="brand-name">Taskora</span>
      </div>

      <nav className="nav" aria-label="Views">
        {NAV.map((n) => (
          <button
            key={n.id}
            className={`nav-item${view === n.id ? ' is-active' : ''}`}
            onClick={() => setView(n.id)}
            aria-current={view === n.id ? 'page' : undefined}
          >
            <Icon name={n.icon} size={19} />
            <span className="nav-label">{n.label}</span>
            <span className="nav-count">{c[n.id]}</span>
          </button>
        ))}
      </nav>

      <div className="side-section">
        <p className="eyebrow">Priority</p>
        <PriorityFilter />
      </div>

      <div className="side-foot">
        <p className="side-foot-tip">Your tasks save on this device automatically.</p>
      </div>
    </aside>
  )
}
