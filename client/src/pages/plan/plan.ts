import type { PlanTarget, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, mondayOf, WEEKDAYS } from "@/utils/date"

export type PlanDates = { start: Date; end: Date }

const span = (start: Date, weeks: number): PlanDates => ({ start, end: addDays(start, weeks * 7 - 1) })

/**
 * First and last day of the active plan and each upcoming one, by plan id. A plan's own start date wins
 * (plans made in Create plan have one). Otherwise: the active plan began on the Monday `currentWeek - 1`
 * weeks back, and each upcoming plan starts the day after the one before it ends (with no active plan,
 * next Monday). Finished plans use the days they started and ended, when known.
 */
export const planDates = (plans: TrainingPlan[], today: Date): Map<string, PlanDates> => {
  const out = new Map<string, PlanDates>()
  const active = plans.find((p) => p.status === "active")
  let next = addDays(mondayOf(today), 7)
  if (active) {
    const start = active.setup
      ? fromDateKey(active.setup.startDate)
      : addDays(mondayOf(today), -7 * (active.currentWeek - 1))
    const dates = span(start, active.weeks)
    out.set(active.id, dates)
    next = addDays(dates.end, 1)
  }
  for (const p of plans.filter((p) => p.status === "upcoming")) {
    const dates = span(p.setup ? fromDateKey(p.setup.startDate) : next, p.weeks)
    out.set(p.id, dates)
    next = addDays(dates.end, 1)
  }
  for (const p of plans.filter((p) => p.status === "finished" && p.startedOn && p.endedOn)) {
    out.set(p.id, { start: fromDateKey(p.startedOn!), end: fromDateKey(p.endedOn!) })
  }
  return out
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// "Mon 17 Nov", plus the year when it isn't this year ("Mon 25 Aug 2025"). Built by hand: en-GB adds a
// comma once there's a year ("Mon, 25 Aug 2025") and writes September as "Sept".
const day = (d: Date) => {
  const year = d.getFullYear() === new Date().getFullYear() ? "" : ` ${d.getFullYear()}`
  return `${WEEKDAYS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()]}${year}`
}

/** "Mon 17 Nov – Sun 8 Feb"; a plan ended early: "Started Mon 6 Jul · ended Thu 6 Aug". */
export const formatPlanDates = ({ start, end }: PlanDates, endedEarly = false) =>
  endedEarly ? `Started ${day(start)} · ended ${day(end)}` : `${day(start)} – ${day(end)}`

/** The split days a week of the plan runs: the newest schedule entry that has started by then. */
export const daysForWeek = (plan: TrainingPlan, week: number) =>
  [...plan.schedule].reverse().find((e) => e.fromWeek <= week)?.days ?? plan.schedule[0]?.days ?? []

/** An exercise's starting target on a day. Plans made before targets existed (the samples) get the same
 * defaults as a new row in Create plan: 3 × 8–12, no weight, the plan's rest. */
export const planTarget = (plan: TrainingPlan, day: number, exerciseId: string): PlanTarget =>
  plan.setup?.targets[day]?.find((t) => t.exerciseId === exerciseId) ?? {
    exerciseId,
    sets: 3,
    repsMin: 8,
    repsMax: 12,
    startWeight: null,
    restSeconds: null,
  }

/** Workouts in the whole plan, and those in weeks already behind it (all of them once it's finished). */
export const planSessions = (plan: TrainingPlan) => {
  let total = 0
  let done = 0
  const weeksDone = plan.status === "finished" ? plan.currentWeek : plan.status === "active" ? plan.currentWeek - 1 : 0
  for (let w = 1; w <= plan.weeks; w++) {
    const n = daysForWeek(plan, w).filter(Boolean).length
    total += n
    if (w <= weeksDone) done += n
  }
  return { total, done }
}
