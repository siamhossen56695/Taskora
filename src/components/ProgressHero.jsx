import { useApp } from '../context/AppContext.jsx'
import { dayProgress } from '../lib/tasks.js'
import { greeting, longDate } from '../lib/date.js'
import ProgressRing from './ProgressRing.jsx'
import Icon from './Icon.jsx'

function message({ done, total, pct }) {
  if (total === 0) return 'Nothing due today. Enjoy the calm — or plan ahead.'
  if (pct >= 100) return 'All clear for today. Beautifully done.'
  const left = total - done
  if (done === 0) return `${total} ${total === 1 ? 'task' : 'tasks'} for today. Let’s make a start.`
  if (pct >= 60) return `Almost there — ${left} to go.`
  return `You’re on track — ${done} of ${total} done.`
}

export default function ProgressHero() {
  const { tasks } = useApp()
  const p = dayProgress(tasks)
  const complete = p.total > 0 && p.pct >= 100

  return (
    <section className="hero card" aria-label="Today’s progress">
      <div className="hero-text">
        <p className="hero-eyebrow">{longDate()}</p>
        <h1 className="hero-title">{greeting()}.</h1>
        <p className="hero-msg">{message(p)}</p>
      </div>
      <ProgressRing pct={p.pct} size={132} stroke={11}>
        {complete ? (
          <span className="ring-done">
            <Icon name="check" size={36} strokeWidth={2.6} />
          </span>
        ) : (
          <span className="ring-stat">
            <span className="ring-num">{p.done}</span>
            <span className="ring-sub">of {p.total}</span>
          </span>
        )}
      </ProgressRing>
    </section>
  )
}
