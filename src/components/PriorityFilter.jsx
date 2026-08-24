import { useApp } from '../context/AppContext.jsx'
import { PRIORITIES, PRIORITY_LABELS } from '../lib/tasks.js'

export default function PriorityFilter() {
  const { priorityFilter, togglePriority } = useApp()
  return (
    <div className="prio-filter" role="group" aria-label="Filter by priority">
      {PRIORITIES.map((p) => {
        const active = priorityFilter.includes(p)
        return (
          <button
            key={p}
            className={`prio-chip prio-${p}${active ? ' is-active' : ''}`}
            aria-pressed={active}
            onClick={() => togglePriority(p)}
          >
            <span className="prio-dot" aria-hidden="true" />
            {PRIORITY_LABELS[p]}
          </button>
        )
      })}
    </div>
  )
}
