import type { DateKey } from "@/utils/date"

/** One exercise of a planned workout. reps is a range as written, e.g. '8–12'. */
export type PlannedExercise = { exerciseId: string; name: string; sets: number; reps: string; restSeconds: number }

/** planDay: where it sits in the active plan ("week 3 day 1"); null = not from a plan. */
export type PlannedWorkout = {
  date: DateKey
  name: string
  minutes: number
  exercises: PlannedExercise[]
  planDay: { week: number; day: number } | null
}

/** One training day of a split: its name ("Upper") and exercises, in order. */
export type SplitDay = { name: string; exerciseIds: string[] }

/**
 * A weekly split. days: seven slots, null = rest.
 * schedule "fixed" (default): the slots are Mon … Sun. "flexible": N days a week on any days, done in order
 * (Day 1, Day 2…); the training days fill the first N slots.
 */
export type Split = {
  id: string
  name: string
  kind: "custom" | "builtin"
  schedule?: SplitSchedule
  days: (SplitDay | null)[]
}
export type SplitSchedule = "fixed" | "flexible"

/** The plan's own copy of its split's days, used from `fromWeek` on (until a later entry). */
export type PlanScheduleEntry = { fromWeek: number; days: (SplitDay | null)[] }

/** A training plan: a split run for a number of weeks. `split` is the split's name as shown;
 * `schedule` is the plan's own copy of the split, so editing the split changes a plan only when asked. */
export type TrainingPlan = {
  id: string
  name: string
  splitId: string
  split: string
  status: "active" | "upcoming" | "finished"
  weeks: number
  currentWeek: number
  schedule: PlanScheduleEntry[]
  /** Dates, rest and targets from the Create plan screen (1m). The sample plans have none. */
  setup?: PlanSetup
  /** Finished plans: the first day, and the day it finished (its last day, or the day it was ended early). */
  startedOn?: DateKey
  endedOn?: DateKey
}

/** Rest between sets: the plan's default and the timer's options. */
export type PlanRest = {
  seconds: number
  /** Start the rest timer after each completed set. */
  autoStart: boolean
  /** Sound and vibrate when the rest ends. */
  alertAtEnd: boolean
  /** Send a notification when the rest ends (the installed app, with permission). */
  notifyAtEnd: boolean
}

/** One exercise's starting targets in a plan. startWeight null = none set (or it records no weight);
 * restSeconds null = the plan's default rest. */
export type PlanTarget = {
  exerciseId: string
  sets: number
  repsMin: number
  repsMax: number
  startWeight: number | null
  restSeconds: number | null
}

export type PlanSetup = {
  startDate: DateKey
  rest: PlanRest
  /** Mon … Sun like the split's days; null = a rest day. */
  targets: (PlanTarget[] | null)[]
}

/** What the Create plan screen saves. */
export type NewPlan = { name: string; splitId: string; weeks: number } & PlanSetup

// Muscles and equipment are lists the backend owns (getExerciseOptions), so any string it sends.
export type Muscle = string
export type Equipment = string
/** Smaller muscle groups an exercise also works, e.g. a row's biceps and rear delts. */
export type SecondaryMuscle = string

/** What a set of it records. */
export type RecordType = "weight-reps" | "reps" | "time"
/** level = a machine's pin number, for stacks without kg or lb. */
export type WeightUnit = "kg" | "lb" | "level"

/** The choices for an exercise, in display order: the picker's filters (1f) and the new exercise form (1n).
 * Record types and weight units keep fixed values because the app treats each one differently. */
export type ExerciseOptions = {
  muscles: Muscle[]
  equipment: Equipment[]
  secondaryMuscles: SecondaryMuscle[]
  recordTypes: { value: RecordType; label: string }[]
  weightUnits: { value: WeightUnit; label: string }[]
}

/** An exercise in the library. weightUnit is set only when it records weight; photo is a URL. */
export type Exercise = {
  id: string
  name: string
  muscle: Muscle
  secondary: SecondaryMuscle[]
  equipment: Equipment
  record: RecordType
  weightUnit: WeightUnit | null
  howTo: string
  photo?: string
  favourite: boolean
  /** Made by the user (1n), not part of the built-in library. */
  custom: boolean
}

export type WorkoutTemplate = { id: string; name: string }

/** A finished workout. */
export type WorkoutSession = { date: DateKey; name: string }

/** One set as last done. weight null = the exercise records no weight (reps only). */
export type PreviousSet = { weight: number | null; reps: number }

/** One set as done in a session. weight null = no weight recorded. */
export type SetRecord = { weight: number | null; reps: number }

/** What finishing a workout session (1g) saves. Times are epoch milliseconds. */
export type FinishedSession = {
  date: DateKey
  name: string
  startedAt: number
  finishedAt: number
  exercises: { exerciseId: string; skipped: boolean; note: string; sets: SetRecord[] }[]
}
