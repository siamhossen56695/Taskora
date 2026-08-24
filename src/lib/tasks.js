// Pure task logic: creation, recurrence, grouping, filtering, and progress.
import { todayStr, compareYMD, nextOccurrence, toYMD, dayLabel } from './date.js'

export const PRIORITIES = ['low', 'medium', 'high']
export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' }

let _seq = 0
export function uid() {
  _seq += 1
  return `t_${Date.now().toString(36)}_${_seq.toString(36)}`
}

// Normalize any partial input into a complete task record.
export function makeTask(input = {}) {
  return {
    id: input.id || uid(),
    title: (input.title || '').trim(),
    notes: (input.notes || '').trim(),
    priority: PRIORITIES.includes(input.priority) ? input.priority : 'medium',
    date: input.date || todayStr(),
    time: input.time || '',
    repeat: input.repeat || 'none',
    completed: !!input.completed,
    completedAt: input.completedAt ?? null,
    createdAt: input.createdAt ?? Date.now(),
  }
}

const PRANK = { high: 0, medium: 1, low: 2 }

// Active tasks sort: by date, then timed-before-untimed (earliest first), then priority, then age.
export function byActive(a, b) {
  const d = compareYMD(a.date, b.date)
  if (d !== 0) return d
  if (a.time && b.time) {
    if (a.time !== b.time) return a.time < b.time ? -1 : 1
  } else if (a.time) return -1
  else if (b.time) return 1
  if (PRANK[a.priority] !== PRANK[b.priority]) return PRANK[a.priority] - PRANK[b.priority]
  return a.createdAt - b.createdAt
}

export function byCompleted(a, b) {
  return (b.completedAt || 0) - (a.completedAt || 0)
}

export function isOverdue(task) {
  return !task.completed && compareYMD(task.date, todayStr()) < 0
}

export function counts(tasks) {
  const today = todayStr()
  let t = 0, u = 0, c = 0
  for (const task of tasks) {
    if (task.completed) c++
    else if (compareYMD(task.date, today) <= 0) t++
    else u++
  }
  return { today: t, upcoming: u, completed: c }
}

// Base list for a view, sorted. 'today' includes overdue tasks.
export function selectView(tasks, view) {
  const today = todayStr()
  if (view === 'completed') return tasks.filter((t) => t.completed).sort(byCompleted)
  if (view === 'upcoming')
    return tasks.filter((t) => !t.completed && compareYMD(t.date, today) > 0).sort(byActive)
  return tasks.filter((t) => !t.completed && compareYMD(t.date, today) <= 0).sort(byActive)
}

export function applySearch(tasks, q) {
  const s = q.trim().toLowerCase()
  if (!s) return tasks
  return tasks.filter(
    (t) => t.title.toLowerCase().includes(s) || (t.notes && t.notes.toLowerCase().includes(s)),
  )
}

export function applyPriority(tasks, prios) {
  if (!prios || prios.length === 0) return tasks
  return tasks.filter((t) => prios.includes(t.priority))
}

// Group a view's (already-sorted) list into labelled sections for display.
export function groupView(list, view) {
  if (view === 'today') {
    const today = todayStr()
    const overdue = list.filter((t) => compareYMD(t.date, today) < 0)
    const now = list.filter((t) => compareYMD(t.date, today) >= 0)
    return [
      overdue.length && { key: 'overdue', label: 'Overdue', tone: 'danger', items: overdue },
      now.length && { key: 'today', label: 'Today', items: now },
    ].filter(Boolean)
  }

  const map = new Map()
  if (view === 'upcoming') {
    for (const t of list) {
      if (!map.has(t.date)) map.set(t.date, [])
      map.get(t.date).push(t)
    }
    return [...map.entries()].map(([date, items]) => ({ key: date, label: dayLabel(date), items }))
  }

  // completed — group by the day each task was finished, newest day first
  for (const t of list) {
    const d = t.completedAt ? toYMD(new Date(t.completedAt)) : t.date
    if (!map.has(d)) map.set(d, [])
    map.get(d).push(t)
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => ({ key: date, label: dayLabel(date), items }))
}

// Daily progress: of everything on the plate today (due today + overdue + finished today),
// how much is done. Drives the progress ring.
export function dayProgress(tasks) {
  const today = todayStr()
  let total = 0, done = 0
  for (const t of tasks) {
    const finishedToday = t.completed && t.completedAt && toYMD(new Date(t.completedAt)) === today
    const activeDue = !t.completed && compareYMD(t.date, today) <= 0
    if (finishedToday) {
      total++
      done++
    } else if (activeDue) {
      total++
    }
  }
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) }
}

// Toggle completion. Non-repeating tasks flip in place. Completing a repeating task logs a
// finished copy for history and advances the live task to its next occurrence.
export function toggleComplete(tasks, id) {
  const idx = tasks.findIndex((t) => t.id === id)
  if (idx === -1) return tasks
  const task = tasks[idx]
  const next = tasks.slice()

  if (task.completed) {
    next[idx] = { ...task, completed: false, completedAt: null }
    return next
  }

  if (task.repeat && task.repeat !== 'none') {
    const record = makeTask({
      ...task,
      id: uid(),
      repeat: 'none',
      completed: true,
      completedAt: Date.now(),
    })
    next[idx] = {
      ...task,
      date: nextOccurrence(task.date, task.repeat),
      completed: false,
      completedAt: null,
    }
    next.push(record)
    return next
  }

  next[idx] = { ...task, completed: true, completedAt: Date.now() }
  return next
}
