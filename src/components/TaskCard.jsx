import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { PRIORITY_LABELS, isOverdue } from '../lib/tasks.js'
import { fmtTime, dayLabel, repeatShort } from '../lib/date.js'
import Icon from './Icon.jsx'

const prefersReduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function TaskCard({ task }) {
  const { toggleTask, deleteTask, openEditor } = useApp()
  const [leaving, setLeaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const overdue = isOverdue(task)

  const cardRef = useRef(null)
  const rafRef = useRef(0)
  const posRef = useRef({ x: 0, y: 0 })

  // The card catches the aura: a bloom that follows the cursor across it. Written
  // straight to the element and capped at one frame, so hovering down a long list
  // costs no React renders.
  function onPointerMove(e) {
    const el = cardRef.current
    if (!el || rafRef.current) return
    const box = el.getBoundingClientRect()
    posRef.current = { x: e.clientX - box.left, y: e.clientY - box.top }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      const node = cardRef.current
      if (!node) return
      node.style.setProperty('--cx', `${posRef.current.x.toFixed(0)}px`)
      node.style.setProperty('--cy', `${posRef.current.y.toFixed(0)}px`)
    })
  }

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  // Completing a task removes it from the active list — let it settle out first for a satisfying beat.
  function onToggle() {
    if (!task.completed && !prefersReduced()) {
      setLeaving(true)
      setTimeout(() => toggleTask(task.id), 340)
    } else {
      toggleTask(task.id)
    }
  }

  return (
    <article
      ref={cardRef}
      onPointerMove={onPointerMove}
      className={`task prio-${task.priority}${task.completed ? ' is-done' : ''}${
        leaving ? ' is-leaving' : ''
      }${overdue ? ' is-overdue' : ''}`}
    >
      <span className="task-bar" aria-hidden="true" />

      <button
        type="button"
        className="check"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={task.completed ? `Mark “${task.title}” as not done` : `Mark “${task.title}” as done`}
        onClick={onToggle}
      >
        <Icon name="check" size={15} strokeWidth={3} className="check-mark" />
      </button>

      <div className="task-body" onClick={() => openEditor(task)}>
        <p className="task-title">{task.title}</p>
        {task.notes && <p className="task-notes">{task.notes}</p>}
        <div className="task-meta">
          {overdue && <span className="chip chip-danger">Overdue</span>}
          <span className={`chip chip-prio prio-${task.priority}`}>
            <span className="prio-dot" aria-hidden="true" />
            {PRIORITY_LABELS[task.priority]}
          </span>
          {task.time && (
            <span className="meta">
              <Icon name="clock" size={14} />
              {fmtTime(task.time)}
            </span>
          )}
          {task.repeat !== 'none' && (
            <span className="meta">
              <Icon name="repeat" size={14} />
              {repeatShort(task.repeat)}
            </span>
          )}
          {overdue && (
            <span className="meta">
              <Icon name="calendar" size={14} />
              {dayLabel(task.date)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        {confirming ? (
          <div className="confirm">
            <span className="confirm-label">Delete?</span>
            <button className="btn-tiny danger" onClick={() => deleteTask(task.id)}>
              Yes
            </button>
            <button className="btn-tiny" onClick={() => setConfirming(false)}>
              No
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="icon-btn ghost"
              aria-label={`Edit “${task.title}”`}
              onClick={() => openEditor(task)}
            >
              <Icon name="edit" size={17} />
            </button>
            <button
              type="button"
              className="icon-btn ghost"
              aria-label={`Delete “${task.title}”`}
              onClick={() => setConfirming(true)}
            >
              <Icon name="trash" size={17} />
            </button>
          </>
        )}
      </div>
    </article>
  )
}
