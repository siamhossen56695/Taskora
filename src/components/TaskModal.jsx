import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { PRIORITIES, PRIORITY_LABELS } from '../lib/tasks.js'
import { REPEAT_LABELS, todayStr } from '../lib/date.js'
import Icon from './Icon.jsx'

const REPEATS = ['none', 'daily', 'weekdays', 'weekly', 'monthly']

function initForm(task) {
  return {
    title: task?.title || '',
    notes: task?.notes || '',
    priority: task?.priority || 'medium',
    date: task?.date || todayStr(),
    time: task?.time || '',
    repeat: task?.repeat || 'none',
  }
}

export default function TaskModal() {
  const { editor, closeEditor, addTask, updateTask } = useApp()
  const { open, task } = editor
  const [form, setForm] = useState(() => initForm(task))
  const titleRef = useRef(null)

  // Reset the form and focus the title each time the editor opens.
  useEffect(() => {
    if (!open) return
    setForm(initForm(task))
    const id = setTimeout(() => titleRef.current?.focus(), 40)
    return () => clearTimeout(id)
  }, [open, task])

  // Close on Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeEditor()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeEditor])

  if (!open) return null

  const editing = !!task?.id
  const canSave = form.title.trim().length > 0
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  function onSubmit(e) {
    e.preventDefault()
    if (!canSave) return
    const clean = { ...form, title: form.title.trim(), notes: form.notes.trim() }
    if (editing) updateTask({ ...task, ...clean })
    else addTask(clean)
    closeEditor()
  }

  return (
    <div className="modal-backdrop" onMouseDown={closeEditor}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Edit task' : 'New task'}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 className="modal-title">{editing ? 'Edit task' : 'New task'}</h2>
          <button className="icon-btn ghost" aria-label="Close" onClick={closeEditor}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span className="field-label">Task</span>
            <input
              ref={titleRef}
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="What needs doing?"
              maxLength={140}
            />
          </label>

          <div className="field">
            <span className="field-label">Priority</span>
            <div className="segment" role="group" aria-label="Priority">
              {PRIORITIES.map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`seg prio-${p}${form.priority === p ? ' is-active' : ''}`}
                  aria-pressed={form.priority === p}
                  onClick={() => set('priority', p)}
                >
                  <span className="prio-dot" aria-hidden="true" />
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Date</span>
              <input className="input" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">
                Time <span className="field-opt">optional</span>
              </span>
              <input className="input" type="time" value={form.time} onChange={(e) => set('time', e.target.value)} />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Repeat</span>
            <div className="select-wrap">
              <select className="input select" value={form.repeat} onChange={(e) => set('repeat', e.target.value)}>
                {REPEATS.map((r) => (
                  <option key={r} value={r}>
                    {REPEAT_LABELS[r]}
                  </option>
                ))}
              </select>
              <Icon name="repeat" size={16} className="select-icon" />
            </div>
          </label>

          <label className="field">
            <span className="field-label">
              Notes <span className="field-opt">optional</span>
            </span>
            <textarea
              className="input textarea"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Add any details…"
              rows={3}
              maxLength={500}
            />
          </label>

          <div className="modal-foot">
            <button type="button" className="btn btn-ghost" onClick={closeEditor}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              {editing ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
