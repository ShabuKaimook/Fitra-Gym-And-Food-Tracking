import type { DateKey } from "@/utils/date"

/** One exercise of a planned workout. reps is a range as written, e.g. '8–12'. startWeight null = none set. */
export type PlannedExercise = {
  exerciseId: string
  name: string
  sets: number
  reps: string
  restSeconds: number
  startWeight: number | null
}

/** Where a workout sits in its plan: "week 3 day 1", both from 1. */
export type PlanPosition = { week: number; day: number }

/** planId and planDay: the plan it comes from, and where in it; null = not from a plan. */
export type PlannedWorkout = {
  date: DateKey
  name: string
  minutes: number
  exercises: PlannedExercise[]
  planId: string | null
  planDay: PlanPosition | null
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

/** One day of a plan's week: its name ("Upper", "" = unnamed) and exercises, in order. Days have no weekday:
 * they're done in order (Day 1, Day 2…), whenever suits. */
export type PlanDay = { name: string; exercises: PlanTarget[] }

/** The days used from `fromWeek` on, until a later entry. */
export type PlanScheduleEntry = { fromWeek: number; days: PlanDay[] }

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

/** A training plan: its days, repeated for a number of weeks. A week is one round of the days, however long
 * that takes. currentWeek and nextDay (both from 1) are where it stands. */
export type TrainingPlan = {
  id: string
  name: string
  status: "active" | "upcoming" | "finished"
  weeks: number
  currentWeek: number
  nextDay: number
  schedule: PlanScheduleEntry[]
  rest: PlanRest
  /** Upcoming: when it should start. Active and finished: when it did. */
  startDate: DateKey
  /** Finished plans: the day of the last workout, or the day it was ended early. */
  endedOn?: DateKey
  endedEarly?: boolean
}

/** What the New plan and Edit plan forms save. */
export type NewPlan = { name: string; weeks: number; startDate: DateKey; rest: PlanRest; days: PlanDay[] }

/** A ready-made set of days to start a plan from. */
export type RecommendedPlan = { id: string; name: string; days: PlanDay[] }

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

/** A finished workout in a list. volume = weight × reps, over every set. */
export type WorkoutSession = {
  /** Made when the session starts; a day can hold several. */
  id: string
  /** Epoch milliseconds; orders the sessions of one day. */
  startedAt: number
  date: DateKey
  name: string
  minutes: number
  volume: number
  planId: string | null
  planDay: PlanPosition | null
}

/** One set as done in a session. weight null = no weight recorded (reps only).
 * rir = reps in reserve, how many more could have been done (0 = none left); null = not logged. */
export type SetRecord = { weight: number | null; reps: number; rir: number | null }

/** One set as last done. */
export type PreviousSet = SetRecord

/** One exercise as done. name and unit are copied in, so editing the exercise later doesn't change history. */
export type LoggedExercise = {
  exerciseId: string
  name: string
  /** null = it records no weight. */
  unit: WeightUnit | null
  skipped: boolean
  /** Added during the workout, not from the plan. */
  added: boolean
  note: string
  /** Only the sets logged. Skipping partway keeps the ones done before. */
  sets: SetRecord[]
}

/** What finishing a workout session (1g) saves. Times are epoch milliseconds. */
export type FinishedSession = {
  id: string
  /** Time spent paused, left out of the workout's minutes. */
  pausedMs: number
  date: DateKey
  name: string
  startedAt: number
  finishedAt: number
  planId: string | null
  planDay: PlanPosition | null
  exercises: LoggedExercise[]
}

/** One finished workout with every set (History). plan is the name the plan had then; null = not from a plan. */
export type WorkoutLog = Omit<FinishedSession, "finishedAt" | "pausedMs"> & {
  minutes: number
  plan: string | null
}
