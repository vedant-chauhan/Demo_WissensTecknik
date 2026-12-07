/** All mock dates are relative to "now" so the prototype always looks live. */
const DAY = 86_400_000

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export const addDays = (d: Date, n: number) => new Date(startOfDay(d).getTime() + n * DAY)

/** Next Monday at least `minDays` away — used for cohort start dates. */
export function nextCohortDate(minDays: number) {
  const d = addDays(new Date(), minDays)
  const shift = (8 - d.getDay()) % 7
  return addDays(d, shift)
}

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('en-IN', opts).format(d)

export const fmtWeekday = (d: Date, style: 'short' | 'long' = 'short') =>
  new Intl.DateTimeFormat('en-IN', { weekday: style }).format(d)
