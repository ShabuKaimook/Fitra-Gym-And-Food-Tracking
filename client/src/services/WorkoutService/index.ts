import type { RequestOptions } from "@/types/api/RequestOptions"
import type { DateKey } from "@/utils/date"
import { exercisesVolume } from "@/utils/volume"
import { lastBefore, mockRequest, onDate } from "@/utils/mockRequest"
import { EXERCISE_OPTIONS, EXERCISES, PLANS, SESSIONS, SPLITS, TEMPLATES, WORKOUTS } from "../mockData"
import { planScheduleAfter } from "./plans"
import type {
  Exercise,
  ExerciseOptions,
  FinishedSession,
  NewPlan,
  PlannedWorkout,
  PreviousSet,
  Split,
  TrainingPlan,
  WorkoutLog,
  WorkoutSession,
  WorkoutTemplate,
} from "./types/Workout"

const summary = ({ date, name, minutes, exercises }: WorkoutLog): WorkoutSession => ({
  date,
  name,
  minutes,
  volume: exercisesVolume(exercises),
})

/** Newest first. */
const newestFirst = () => [...SESSIONS].sort((a, b) => b.date.localeCompare(a.date))

export const WorkoutService = {
  /** null = rest day, nothing planned. */
  getPlannedWorkout: async (date: DateKey, options?: RequestOptions): Promise<PlannedWorkout | null> =>
    mockRequest(onDate(WORKOUTS, date), options),

  /** The plan being followed; null = none. */
  getActivePlan: async (options?: RequestOptions): Promise<TrainingPlan | null> =>
    mockRequest(PLANS.find((p) => p.status === "active") ?? null, options),

  /** One plan; null = no such plan. */
  getPlan: async (id: string, options?: RequestOptions): Promise<TrainingPlan | null> =>
    mockRequest(PLANS.find((p) => p.id === id) ?? null, options),

  /** Every plan: the active one, those waiting to start (in start order) and finished ones. */
  getPlans: async (options?: RequestOptions): Promise<TrainingPlan[]> => mockRequest([...PLANS], options),

  /** Saves a new plan (1m). It's the active one when none is; otherwise it waits as upcoming. */
  createPlan: async ({ name, splitId, weeks, ...setup }: NewPlan): Promise<TrainingPlan> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const split = SPLITS.find((s) => s.id === splitId)
    if (!split) throw new Error(`No split ${splitId}`)
    const active = PLANS.some((p) => p.status === "active")
    const created: TrainingPlan = {
      id: crypto.randomUUID(),
      name,
      splitId,
      split: split.name,
      status: active ? "upcoming" : "active",
      weeks,
      currentWeek: active ? 0 : 1,
      schedule: [{ fromWeek: 1, days: structuredClone(split.days) }],
      setup,
    }
    PLANS.push(created)
    return mockRequest(created)
  },

  /** Every plan built on the split, whatever its status. */
  getPlansUsingSplit: async (splitId: string, options?: RequestOptions): Promise<TrainingPlan[]> =>
    mockRequest(
      PLANS.filter((p) => p.splitId === splitId),
      options,
    ),

  /** Gives the picked plans the split's current days, keeping weeks already played (see planScheduleAfter). */
  updatePlansFromSplit: async ({
    splitId,
    planIds,
  }: {
    splitId: string
    planIds: string[]
  }): Promise<TrainingPlan[]> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const split = SPLITS.find((s) => s.id === splitId)
    if (!split) throw new Error(`Split ${splitId} not found`)
    const updated = PLANS.filter((p) => p.splitId === splitId && planIds.includes(p.id))
    for (const p of updated) p.schedule = planScheduleAfter(p, split.days)
    return mockRequest(updated)
  },

  /** null = no such split. */
  getSplit: async (id: string, options?: RequestOptions): Promise<Split | null> =>
    mockRequest(SPLITS.find((s) => s.id === id) ?? null, options),

  /** Replaces one of the user's own splits; built-in ones are copied instead (createSplit). */
  updateSplit: async (split: Split): Promise<Split> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const i = SPLITS.findIndex((s) => s.id === split.id)
    if (i === -1 || SPLITS[i].kind !== "custom") throw new Error(`Split ${split.id} can't be edited`)
    SPLITS[i] = split
    return mockRequest(split)
  },

  /** The user's own splits first, then the built-in ones. */
  getSplits: async (options?: RequestOptions): Promise<Split[]> =>
    mockRequest(
      [...SPLITS].sort((a, b) => Number(a.kind === "builtin") - Number(b.kind === "builtin")),
      options,
    ),

  /** Saves a new split of the user's own. */
  createSplit: async (split: Omit<Split, "id" | "kind">): Promise<Split> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const created: Split = { ...split, id: crypto.randomUUID(), kind: "custom" }
    SPLITS.push(created)
    return mockRequest(created)
  },

  /** Saves an exercise of the user's own (1n). */
  createExercise: async (exercise: Omit<Exercise, "id" | "custom" | "favourite">): Promise<Exercise> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const created: Exercise = { ...exercise, id: crypto.randomUUID(), custom: true, favourite: false }
    EXERCISES.push(created)
    return mockRequest(created)
  },

  /** The exercise library, by name. */
  getExercises: async (options?: RequestOptions): Promise<Exercise[]> =>
    mockRequest(
      [...EXERCISES].sort((a, b) => a.name.localeCompare(b.name)),
      options,
    ),

  /** Muscles, equipment, record types and weight units to choose from, in display order. */
  getExerciseOptions: async (options?: RequestOptions): Promise<ExerciseOptions> =>
    mockRequest(EXERCISE_OPTIONS, options),

  getTemplates: async (options?: RequestOptions): Promise<WorkoutTemplate[]> => mockRequest(TEMPLATES, options),

  /** The sets last done for each of these exercises, by exercise id. An exercise never done before is left out. */
  getPreviousSets: async (exerciseIds: string[], options?: RequestOptions): Promise<Record<string, PreviousSet[]>> => {
    const done = newestFirst().flatMap((s) => s.exercises.filter((ex) => ex.sets.length > 0))
    const last = exerciseIds.flatMap((id) => {
      const ex = done.find((d) => d.exerciseId === id)
      return ex ? [[id, ex.sets] as const] : []
    })
    return mockRequest(Object.fromEntries(last), options)
  },

  /** Saves a finished workout session (1g). */
  finishSession: async ({ startedAt, finishedAt, ...session }: FinishedSession): Promise<WorkoutSession> => {
    // shortcut: in-memory mock (lost on reload); the API will own this. One workout a day: finishing the same
    // day again replaces it. The plan is the active one, the only plan a workout can come from.
    const plan = session.planDay && PLANS.find((p) => p.status === "active")
    const saved: WorkoutLog = {
      ...session,
      minutes: Math.round((finishedAt - startedAt) / 60000),
      split: plan?.split ?? null,
      plan: plan?.name ?? null,
    }
    const same = SESSIONS.findIndex((s) => s.date === session.date)
    if (same === -1) SESSIONS.push(saved)
    else SESSIONS[same] = saved
    return mockRequest(summary(saved))
  },

  /** Every finished workout, newest first, without its sets (History's list). */
  getSessions: async (options?: RequestOptions): Promise<WorkoutSession[]> =>
    mockRequest(newestFirst().map(summary), options),

  /** The workout done on `date`, with every set; null = none that day. */
  getSession: async (date: DateKey, options?: RequestOptions): Promise<WorkoutLog | null> =>
    mockRequest(onDate(SESSIONS, date), options),

  /** The last workout finished before `date`; null = none. */
  getLastSession: async (date: DateKey, options?: RequestOptions): Promise<WorkoutSession | null> =>
    mockRequest(lastBefore(SESSIONS.map(summary), date), options),
}
