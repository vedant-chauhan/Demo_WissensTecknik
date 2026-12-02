/** All mock dates are relative to "now" so the prototype always looks live. */
const DAY = 86_400_000

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export const addDays = (d: Date, n: number) => new Date(startOfDay(d).getTime() + n * DAY)

export function at(dayOffset: number, hours: number, minutes = 0) {
  const d = addDays(new Date(), dayOffset)
  d.setHours(hours, minutes, 0, 0)
  return d
}

/** Next Monday at least `minDays` away — used for cohort start dates. */
export function nextCohortDate(minDays: number) {
  const d = addDays(new Date(), minDays)
  const shift = (8 - d.getDay()) % 7
  return addDays(d, shift)
}

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('en-IN', opts).format(d)

export const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).format(d).toUpperCase()

export const fmtWeekday = (d: Date, style: 'short' | 'long' = 'short') =>
  new Intl.DateTimeFormat('en-IN', { weekday: style }).format(d)

export const isSameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime()

export function daysBetween(a: Date, b: Date) {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY)
}

export function relativeDay(d: Date) {
  const n = daysBetween(new Date(), d)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n === -1) return 'Yesterday'
  if (n > 1 && n < 7) return fmtWeekday(d, 'long')
  return fmtDate(d)
}

export function countdownParts(target: number, now: number) {
  const diff = Math.max(0, target - now)
  const d = Math.floor(diff / DAY)
  const h = Math.floor((diff % DAY) / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  const s = Math.floor((diff % 60_000) / 1000)
  return { d, h, m, s, done: diff === 0 }
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
