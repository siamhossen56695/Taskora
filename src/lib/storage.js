// localStorage persistence + first-run sample data.
import { makeTask } from './tasks.js'
import { todayStr, addDays } from './date.js'

const KEY = 'taskora.tasks.v1'
// Keys this app has used before, newest first. Read once, then retire.
const LEGACY_KEYS = ['today.tasks.v1']

// Carry tasks over from a previous key so a rename never costs someone their data.
function migrate() {
  for (const legacy of LEGACY_KEYS) {
    const raw = localStorage.getItem(legacy)
    if (raw) {
      localStorage.setItem(KEY, raw)
      localStorage.removeItem(legacy)
      return raw
    }
  }
  return null
}

export function loadTasks() {
  try {
    const raw = localStorage.getItem(KEY) ?? migrate()
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map(makeTask)
    }
  } catch (e) {
    // corrupt or unavailable — fall through to a fresh start
  }
  return null
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks))
  } catch (e) {
    // storage full or blocked — persistence is best-effort, don't crash the app
  }
}

// Friendly starter tasks shown only on the very first visit, so the app never opens empty.
export function seedTasks() {
  const t = todayStr()
  const hourAgo = Date.now() - 60 * 60 * 1000
  return [
    makeTask({ title: 'Morning walk & stretch', priority: 'low', date: t, time: '07:30', repeat: 'daily' }),
    makeTask({
      title: 'Review the design spec',
      notes: 'Check priority-color contrast in dark mode.',
      priority: 'high',
      date: t,
      time: '10:00',
    }),
    makeTask({ title: 'Reply to Priya about the launch', priority: 'medium', date: t, time: '14:00' }),
    makeTask({ title: 'Draft the weekly update', priority: 'medium', date: t, repeat: 'weekly' }),
    makeTask({ title: 'Book dentist appointment', priority: 'high', date: addDays(t, 2), time: '09:00' }),
    makeTask({ title: 'Plan the weekend trip', notes: 'Compare train vs. car.', priority: 'low', date: addDays(t, 4) }),
    makeTask({ title: 'Water the plants', priority: 'low', date: t, completed: true, completedAt: hourAgo }),
  ]
}
