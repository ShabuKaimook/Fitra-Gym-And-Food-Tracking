// Local-time date helpers. Dates are kept at midnight; API/URL dates are 'YYYY-MM-DD' strings.

export type DateKey = string // 'YYYY-MM-DD'

export const toDateKey = (d: Date): DateKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export const addDays = (d: Date, n: number) => {
  const next = new Date(d)
  next.setDate(d.getDate() + n)
  return next
}

// Monday of d's week. getDay() is Sun=0…Sat=6; (+6)%7 turns it into days since Monday (Sun → 6).
/** Short day names, Monday first like mondayOf: index 0 = Mon … 6 = Sun. */
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

export const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))

/** A DateKey back to a local-midnight Date. */
export const fromDateKey = (key: DateKey) => new Date(`${key}T00:00`)

/** Seconds as m:ss, e.g. 90 → "1:30": rest times. */
export const formatRest = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

/** Epoch milliseconds → "18:05", the time of day. */
export const formatTime = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
