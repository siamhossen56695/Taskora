import { useApp } from '../context/AppContext.jsx'
import { selectView, applySearch, applyPriority, groupView } from '../lib/tasks.js'
import TaskCard from './TaskCard.jsx'
import EmptyState from './EmptyState.jsx'

export default function TaskList() {
  const { tasks, view, search, priorityFilter } = useApp()

  const base = selectView(tasks, view)
  const list = applyPriority(applySearch(base, search), priorityFilter)

  if (list.length === 0) {
    return <EmptyState view={view} query={search.trim()} />
  }

  const groups = groupView(list, view)
  return (
    <div className="list">
      {groups.map((g) => (
        <section key={g.key} className="group">
          <div className={`group-head${g.tone === 'danger' ? ' is-danger' : ''}`}>
            <h2 className="group-label">{g.label}</h2>
            <span className="group-count">{g.items.length}</span>
          </div>
          <div className="group-items">
            {g.items.map((t) => (
              <TaskCard key={t.id} task={t} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
