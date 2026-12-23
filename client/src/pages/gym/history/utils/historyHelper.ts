import type { LoggedExercise, SetRecord, WorkoutLog, WorkoutSession } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, mondayOf, type DateKey } from "@/utils/date"

/** A number in full: 4564.5 → "4,564.5". */
export const fullNumber = (n: number) => n.toLocaleString("en")

/** Reps only: none of its sets has a weight, so it has no volume. */
export const isRepsOnly = (ex: LoggedExercise) => ex.sets.every((s) => s.weight === null)

export const totalReps = (ex: LoggedExercise) => ex.sets.reduce((sum, s) => sum + s.reps, 0)

/** Why an exercise has no sets; null = it has some. */
export const noSetsLabel = (ex: LoggedExercise) =>
  ex.sets.length > 0 ? null : ex.skipped ? "Skipped" : "No sets logged"

/** What was different about an exercise that day, if anything. */
export const exerciseRemark = (ex: LoggedExercise) =>
  [ex.added && "Added that day", ex.skipped && "Skipped the rest"].filter(Boolean).join(", ")

/** "60 × 10", or "8 reps" with no weight. */
export const setLabel = ({ weight, reps }: SetRecord) =>
  weight === null ? `${reps} reps` : `${fullNumber(weight)} × ${reps}`

/** Any set of it has RIR: only then is a set without one worth pointing out. */
export const hasRir = (ex: LoggedExercise) => ex.sets.some((s) => s.rir !== null)

export const rirLabel = ({ rir }: SetRecord) => (rir === null ? "No RIR" : `${rir} RIR`)

/** The split and plan it came from, one line each. */
export const planLines = ({ split, plan, planDay }: WorkoutLog) => {
  const lines = [
    split && `${split} split`,
    plan && (planDay ? `${plan}, week ${planDay.week} day ${planDay.day}` : plan),
  ].filter((line): line is string => Boolean(line))
  return lines.length > 0 ? lines : ["Not from a plan"]
}

/** How volume is counted, naming the exercises left out of the total. */
export const volumeNote = (exercises: LoggedExercise[]) => {
  const names = exercises.filter((ex) => ex.sets.length > 0 && isRepsOnly(ex)).map((ex) => ex.name)
  if (names.length === 0) return "Volume is weight × reps."
  const list = new Intl.ListFormat("en-GB").format(names)
  return `Volume is weight × reps. ${list} ${names.length === 1 ? "has no weight, so it isn't" : "have no weight, so they aren't"} in the total.`
}

/** "14 – 20 Dec", "30 Nov – 6 Dec"; with the year when it isn't this one. */
const weekLabel = (monday: Date, today: Date) => {
  if (monday.getTime() === mondayOf(today).getTime()) return "This week"
  const sunday = addDays(monday, 6)
  const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "short" })
  const from = month(monday) === month(sunday) ? monday.getDate() : `${monday.getDate()} ${month(monday)}`
  const year = sunday.getFullYear() === today.getFullYear() ? "" : ` ${sunday.getFullYear()}`
  return `${from} – ${sunday.getDate()} ${month(sunday)}${year}`
}

const LIST_SIZE = 10

/** The ten workouts to list for a day, from every one newest first: the latest ten, else the ten that day falls
 * in. Fixed tens, so picking another one in the list never moves it. */
export const sessionsNear = (sessions: WorkoutSession[], date: DateKey) => {
  // The day's own workout, or the last one before it; older than all of them: the oldest.
  const found = sessions.findIndex((s) => s.date <= date)
  const at = found === -1 ? sessions.length - 1 : found
  const start = Math.max(0, Math.floor(at / LIST_SIZE) * LIST_SIZE)
  return sessions.slice(start, start + LIST_SIZE)
}

/** Workouts under the week they were done in, keeping their order. */
export const groupByWeek = (sessions: WorkoutSession[], today: Date) => {
  const weeks: { label: string; sessions: WorkoutSession[] }[] = []
  for (const s of sessions) {
    const label = weekLabel(mondayOf(fromDateKey(s.date)), today)
    const last = weeks.at(-1)
    if (last?.label === label) last.sessions.push(s)
    else weeks.push({ label, sessions: [s] })
  }
  return weeks
}
