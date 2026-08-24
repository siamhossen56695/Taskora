import { useApp } from '../context/AppContext.jsx'
import Icon from './Icon.jsx'

const COPY = {
  today: {
    icon: 'sparkle',
    title: 'You’re all clear',
    body: 'Nothing due today. Add a task, or enjoy the calm.',
  },
  upcoming: {
    icon: 'calendar',
    title: 'Nothing ahead',
    body: 'No upcoming tasks. Your future self says thanks.',
  },
  completed: {
    icon: 'check-circle',
    title: 'Nothing finished yet',
    body: 'Completed tasks gather here. Go check something off.',
  },
}

export default function EmptyState({ view, query }) {
  const { openEditor } = useApp()

  if (query) {
    return (
      <div className="empty">
        <span className="empty-icon">
          <Icon name="search" size={26} />
        </span>
        <h2 className="empty-title">No matches</h2>
        <p className="empty-body">Nothing matches “{query}”. Try a different word.</p>
      </div>
    )
  }

  const c = COPY[view]
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon name={c.icon} size={26} />
      </span>
      <h2 className="empty-title">{c.title}</h2>
      <p className="empty-body">{c.body}</p>
      {view === 'today' && (
        <button className="btn btn-primary" onClick={() => openEditor()}>
          <Icon name="plus" size={18} strokeWidth={2.2} />
          <span>Add a task</span>
        </button>
      )}
    </div>
  )
}
