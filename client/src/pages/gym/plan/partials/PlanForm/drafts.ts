import type { PlanDay } from "@/services/WorkoutService/types/Workout"
import type { DayDraft, ExerciseDraft } from "./schema"

/** What an exercise starts with when it's added. */
export const newExercise = (exerciseId: string): ExerciseDraft => ({
  exerciseId,
  sets: 3,
  repsMin: 8,
  repsMax: 12,
  startWeight: null,
  rest: null,
})

/** A plan's days as the form edits them. A copy: the plan they came from never changes. */
export const toDrafts = (days: PlanDay[]): DayDraft[] =>
  days.map((d) => ({
    name: d.name,
    exercises: d.exercises.map((t) => ({
      exerciseId: t.exerciseId,
      sets: t.sets,
      repsMin: t.repsMin,
      repsMax: t.repsMax,
      startWeight: t.startWeight,
      rest: t.restSeconds,
    })),
  }))

/** The form's days as a plan keeps them. */
export const toPlanDays = (days: DayDraft[]): PlanDay[] =>
  days.map((d) => ({
    name: d.name.trim(),
    exercises: d.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      sets: e.sets,
      repsMin: e.repsMin,
      repsMax: e.repsMax,
      startWeight: e.startWeight,
      restSeconds: e.rest,
    })),
  }))

/** Day `from` (name, exercises and their targets) onto the days in `to`, replacing them. The index right after the
 * last day adds a new one. */
export const copyDayTo = (days: DayDraft[], from: number, to: number[]): DayDraft[] => {
  const all = to.includes(days.length) ? [...days, days[from]] : days
  return all.map((d, i) => (to.includes(i) ? structuredClone(days[from]) : d))
}

/** The day (0-based) a failed Save is about: "days.1.exercises" → 1. */
export const badDay = (errors: Record<string, string> = {}) => {
  const path = Object.keys(errors).find((p) => p.startsWith("days."))
  return path === undefined ? undefined : Number(path.split(".")[1])
}
