import { daysForWeek, repRange } from "@/services/WorkoutService/plans"
import type { Exercise, PlanDay, PlanTarget, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, WEEKDAYS } from "@/utils/date"

export type PlanDates = { start: Date; end: Date }

/** First and last day. A finished plan's last day is when it ended; the others' is where its weeks run out, if they
 * go one a week. */
export const planDates = (plan: TrainingPlan): PlanDates => {
  const start = fromDateKey(plan.startDate)
  return { start, end: plan.endedOn ? fromDateKey(plan.endedOn) : addDays(start, plan.weeks * 7 - 1) }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// "Mon 17 Nov", plus the year when it isn't this year ("Mon 25 Aug 2025"). Built by hand: en-GB adds a
// comma once there's a year ("Mon, 25 Aug 2025") and writes September as "Sept".
const day = (d: Date, until = d) => {
  const [year, last] = [d.getFullYear(), until.getFullYear()]
  // A range within one year says it once, at its end.
  const hide = year === new Date().getFullYear() || (until !== d && year === last)
  return `${WEEKDAYS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()]}${hide ? "" : ` ${year}`}`
}

/** "Mon 17 Nov – Sun 8 Feb"; a plan ended early: "Ended Thu 6 Aug, week 5 of 8". */
export const formatPlanDates = (plan: TrainingPlan) => {
  const { start, end } = planDates(plan)
  return plan.endedEarly
    ? `Ended ${day(end)}, week ${plan.currentWeek} of ${plan.weeks}`
    : `${day(start, end)} – ${day(end)}`
}

/** Workouts in the whole plan, and how many are behind where it stands. */
export const planSessions = (plan: TrainingPlan) => {
  let total = 0
  let done = 0
  for (let w = 1; w <= plan.weeks; w++) {
    const n = daysForWeek(plan, w).length
    total += n
    if (w < plan.currentWeek) done += n
    else if (w === plan.currentWeek) done += plan.nextDay - 1
  }
  return { total, done: plan.status === "finished" && !plan.endedEarly ? total : done }
}

/** "6 days a week", "1 day a week". */
export const daysAWeek = (n: number) => `${n} day${n === 1 ? "" : "s"} a week`
export const countOf = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`

/** "4 days, Upper, Lower"; names that only differ in their last word share the rest: "Full body A, B, C". */
export const daysLine = (days: PlanDay[]) => {
  const names = [...new Set(days.map((d) => d.name).filter(Boolean))]
  const start = names[0]?.slice(0, names[0].lastIndexOf(" ") + 1)
  const short =
    start && names.length > 1 && names.every((n) => n.startsWith(start) && !n.slice(start.length).includes(" "))
      ? [names[0], ...names.slice(1).map((n) => n.slice(start.length))]
      : names
  return [countOf(days.length, "day"), ...short].join(", ")
}

/** Days with the same name and exercises as one, with their numbers (from 1): Push on days 1 and 4. */
export const groupDays = (days: PlanDay[]) => {
  const groups = new Map<string, { day: PlanDay; numbers: number[] }>()
  days.forEach((d, i) => {
    const key = JSON.stringify(d)
    const group = groups.get(key)
    if (group) group.numbers.push(i + 1)
    else groups.set(key, { day: d, numbers: [i + 1] })
  })
  return [...groups.values()]
}

/** "3 × 8–12, 60 kg", "3 × 6–10" with no start weight. */
export const targetLabel = (t: PlanTarget, exercise?: Exercise) => {
  const unit = exercise?.weightUnit
  const weight =
    t.startWeight === null || !unit ? "" : unit === "level" ? `, level ${t.startWeight}` : `, ${t.startWeight} ${unit}`
  return `${t.sets} × ${repRange(t.repsMin, t.repsMax)}${weight}`
}
