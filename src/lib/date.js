// Date & recurrence helpers.
// Convention: dates are stored as 'YYYY-MM-DD' local strings, times as 'HH:MM' (24h) or ''.

export function pad(n) {
  return String(n).padStart(2, '0')
}

export function toYMD(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayStr() {
  return toYMD(new Date())
}

export function parseYMD(ymd) {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Lexical compare is safe for zero-padded YYYY-MM-DD. -1 if a<b, 0 equal, 1 if a>b.
export function compareYMD(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

export function addDays(ymd, n) {
  const d = parseYMD(ymd)
  d.setDate(d.getDate() + n)
  return toYMD(d)
}

export function addMonths(ymd, n) {
  const d = parseYMD(ymd)
  const targetDay = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(targetDay, lastDay))
  return toYMD(d)
}

// Given an occurrence date and a repeat rule, return the next occurrence's date.
export function nextOccurrence(ymd, repeat) {
  switch (repeat) {
    case 'daily':
      return addDays(ymd, 1)
    case 'weekly':
      return addDays(ymd, 7)
    case 'weekdays': {
      let next = addDays(ymd, 1)
      let dow = parseYMD(next).getDay()
      while (dow === 0 || dow === 6) {
        next = addDays(next, 1)
        dow = parseYMD(next).getDay()
      }
      return next
    }
    case 'monthly':
      return addMonths(ymd, 1)
    default:
      return ymd
  }
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function dayLabel(ymd) {
  const t = todayStr()
  if (ymd === t) return 'Today'
  if (ymd === addDays(t, 1)) return 'Tomorrow'
  if (ymd === addDays(t, -1)) return 'Yesterday'
  const d = parseYMD(ymd)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}${sameYear ? '' : ', ' + d.getFullYear()}`
}

export function fmtTime(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${pad(m)} ${period}`
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function longDate(date = new Date()) {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`
}

export const REPEAT_LABELS = {
  none: 'Does not repeat',
  daily: 'Every day',
  weekdays: 'Every weekday',
  weekly: 'Every week',
  monthly: 'Every month',
}

export function repeatShort(repeat) {
  switch (repeat) {
    case 'daily':
      return 'Daily'
    case 'weekdays':
      return 'Weekdays'
    case 'weekly':
      return 'Weekly'
    case 'monthly':
      return 'Monthly'
    default:
      return ''
  }
}
