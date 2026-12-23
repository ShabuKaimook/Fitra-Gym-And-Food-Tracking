import type { DateKey } from "@/utils/date"
import type {
  Exercise,
  PlanDay,
  PlannedWorkout,
  PlanPosition,
  PlanScheduleEntry,
  TrainingPlan,
  WorkoutSession,
} from "./types/Workout"

/** The days a week of the plan runs: the newest schedule entry that has started by then. */
export const daysForWeek = (plan: TrainingPlan, week: number): PlanDay[] =>
  [...plan.schedule].reverse().find((e) => e.fromWeek <= week)?.days ?? plan.schedule[0]?.days ?? []

/** The plan's newest days, also ones that only start next week: what editing, copying and sharing work on. */
export const latestDays = (plan: TrainingPlan): PlanDay[] => plan.schedule.at(-1)?.days ?? []

/** The first week changed days would run in. The week in progress stays as it began, unless none of it is done. */
export const editFromWeek = (plan: TrainingPlan) =>
  plan.status === "active" && plan.nextDay > 1 ? plan.currentWeek + 1 : Math.max(1, plan.currentWeek)

// The plan's schedule after an edit. Weeks already played keep what they had:
// - active: the new days start next week (this week when none of it is done).
// - upcoming: nothing is played yet, so the new days are the whole plan.
// - finished, or the same days again: unchanged.
export const planScheduleAfter = (plan: TrainingPlan, days: PlanDay[]): PlanScheduleEntry[] => {
  if (plan.status === "finished" || JSON.stringify(days) === JSON.stringify(latestDays(plan))) return plan.schedule
  const copy = structuredClone(days)
  if (plan.status === "upcoming") return [{ fromWeek: 1, days: copy }]
  const fromWeek = editFromWeek(plan)
  // An earlier update for the same week (or later) is replaced, not stacked.
  return [...plan.schedule.filter((e) => e.fromWeek < fromWeek), { fromWeek, days: copy }]
}

/**
 * The plan after a workout of it was finished: next is the day after that one, then Day 1 of the next week; after
 * the last workout the plan is finished. It only moves forward, so repeating a day, or saving a workout twice,
 * changes nothing.
 */
export const advancePlan = (plan: TrainingPlan, done: PlanPosition, date: DateKey): TrainingPlan => {
  if (plan.status !== "active") return plan
  const next =
    done.day < daysForWeek(plan, done.week).length
      ? { week: done.week, day: done.day + 1 }
      : { week: done.week + 1, day: 1 }
  const ahead = next.week > plan.currentWeek || (next.week === plan.currentWeek && next.day > plan.nextDay)
  if (!ahead) return plan
  if (next.week > plan.weeks) return { ...plan, status: "finished", currentWeek: plan.weeks, endedOn: date }
  return { ...plan, currentWeek: next.week, nextDay: next.day }
}

/** The plans waiting to start, soonest first. */
export const upNext = (plans: TrainingPlan[]) =>
  plans.filter((p) => p.status === "upcoming").sort((a, b) => a.startDate.localeCompare(b.startDate))

/** With no plan running, the first one up next starts on `date`. */
export const startNext = (plans: TrainingPlan[], date: DateKey): TrainingPlan[] => {
  if (plans.some((p) => p.status === "active")) return plans
  const next = upNext(plans)[0]
  return plans.map((p) =>
    p === next ? { ...p, status: "active" as const, currentWeek: 1, nextDay: 1, startDate: date } : p,
  )
}

/** "Upper", or "Day 2" for a day left unnamed. `day` counts from 1. */
export const dayName = (days: PlanDay[], day: number) => days[day - 1]?.name || `Day ${day}`

/** "Day 2 Upper", or "Day 2" for a day left unnamed. */
export const dayTitle = (day: number | undefined, name: string) =>
  day === undefined ? name : name && name !== `Day ${day}` ? `Day ${day} ${name}` : `Day ${day}`

/** The days (from 1) of the plan's current week that have a workout logged. */
export const doneDays = (plan: TrainingPlan, sessions: WorkoutSession[]) =>
  new Set(
    sessions.flatMap((s) => (s.planId === plan.id && s.planDay?.week === plan.currentWeek ? [s.planDay.day] : [])),
  )

/** 8 and 12 → "8–12"; 5 and 5 → "5". */
export const repRange = (min: number, max: number) => (min === max ? String(min) : `${min}–${max}`)

// Rough, for "about 50 min": 45 s a set and its rest, plus 3 minutes to set up each exercise, to the nearest 5.
const SET_SECONDS = 45
const SETUP_SECONDS = 180
export const workoutMinutes = (day: PlanDay, defaultRest: number) => {
  const seconds = day.exercises.reduce(
    (sum, t) => sum + SETUP_SECONDS + t.sets * (SET_SECONDS + (t.restSeconds ?? defaultRest)),
    0,
  )
  return Math.max(5, Math.round(seconds / 300) * 5)
}

/** The workout for a day of the plan's current week, by default the next one. null = no such day. */
export const plannedFrom = (
  plan: TrainingPlan,
  library: Exercise[],
  date: DateKey,
  day = plan.nextDay,
): PlannedWorkout | null => {
  const days = daysForWeek(plan, plan.currentWeek)
  const planned = days[day - 1]
  if (!planned) return null
  return {
    date,
    name: dayName(days, day),
    minutes: workoutMinutes(planned, plan.rest.seconds),
    exercises: planned.exercises.map((t) => ({
      exerciseId: t.exerciseId,
      name: library.find((e) => e.id === t.exerciseId)?.name ?? t.exerciseId,
      sets: t.sets,
      reps: repRange(t.repsMin, t.repsMax),
      restSeconds: t.restSeconds ?? plan.rest.seconds,
      startWeight: t.startWeight,
    })),
    planId: plan.id,
    planDay: { week: plan.currentWeek, day },
  }
}
