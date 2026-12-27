import type { RequestOptions } from "@/types/api/RequestOptions"
import { startOfToday, toDateKey, type DateKey } from "@/utils/date"
import { exercisesVolume } from "@/utils/volume"
import { lastBefore, mockRequest } from "@/utils/mockRequest"
import { EXERCISE_OPTIONS, EXERCISES, PLANS, RECOMMENDED_PLANS, SESSIONS, TEMPLATES } from "../mockData"
import { advancePlan, plannedFrom, planScheduleAfter, startNext } from "./plans"
import type {
  Exercise,
  ExerciseOptions,
  FinishedSession,
  NewPlan,
  PlannedWorkout,
  PreviousSet,
  RecommendedPlan,
  TrainingPlan,
  WorkoutLog,
  WorkoutSession,
  WorkoutTemplate,
} from "./types/Workout"

const summary = ({ id, startedAt, date, name, minutes, exercises, planId, planDay }: WorkoutLog): WorkoutSession => ({
  id,
  startedAt,
  date,
  name,
  minutes,
  volume: exercisesVolume(exercises),
  planId,
  planDay,
})

/** Newest first; two on one day by when they started. */
const newestFirst = () => [...SESSIONS].sort((a, b) => b.date.localeCompare(a.date) || b.startedAt - a.startedAt)

// shortcut: in-memory mock (lost on reload); the API will own this. Swaps one plan for its new version, and starts
// the next one waiting if that leaves none running.
const replacePlan = (plan: TrainingPlan, date: DateKey) => {
  const plans = PLANS.map((p) => (p.id === plan.id ? plan : p))
  PLANS.splice(0, PLANS.length, ...startNext(plans, date))
}
const planById = (id: string) => {
  const plan = PLANS.find((p) => p.id === id)
  if (!plan) throw new Error(`No plan ${id}`)
  return plan
}

export const WorkoutService = {
  /** The active plan's workout to do on `date`: its next day, or `day` (from 1) when another was picked. null = no
   * active plan, or no such day. */
  getPlannedWorkout: async (date: DateKey, day?: number, options?: RequestOptions): Promise<PlannedWorkout | null> => {
    const plan = PLANS.find((p) => p.status === "active")
    return mockRequest(plan ? plannedFrom(plan, EXERCISES, date, day) : null, options)
  },

  /** The plan being followed; null = none. */
  getActivePlan: async (options?: RequestOptions): Promise<TrainingPlan | null> =>
    mockRequest(PLANS.find((p) => p.status === "active") ?? null, options),

  /** One plan; null = no such plan. */
  getPlan: async (id: string, options?: RequestOptions): Promise<TrainingPlan | null> =>
    mockRequest(PLANS.find((p) => p.id === id) ?? null, options),

  /** Every plan: the active one, those waiting to start (in start order) and finished ones. */
  getPlans: async (options?: RequestOptions): Promise<TrainingPlan[]> => mockRequest([...PLANS], options),

  /** Ready-made plans to start a new one from. */
  getRecommendedPlans: async (options?: RequestOptions): Promise<RecommendedPlan[]> =>
    mockRequest(RECOMMENDED_PLANS, options),

  /** Saves a new plan. It's the active one when none is; otherwise it waits as upcoming. */
  createPlan: async ({ days, ...plan }: NewPlan): Promise<TrainingPlan> => {
    const active = PLANS.some((p) => p.status === "active")
    const created: TrainingPlan = {
      ...plan,
      id: crypto.randomUUID(),
      status: active ? "upcoming" : "active",
      currentWeek: active ? 0 : 1,
      nextDay: 1,
      schedule: [{ fromWeek: 1, days: structuredClone(days) }],
    }
    PLANS.push(created)
    return mockRequest(created)
  },

  /** Changes a plan that isn't finished. Weeks already played keep their days (see planScheduleAfter). */
  updatePlan: async ({ id, days, ...changes }: NewPlan & { id: string }): Promise<TrainingPlan> => {
    const plan = planById(id)
    if (plan.status === "finished") throw new Error(`Plan ${id} is finished`)
    const updated = { ...plan, ...changes, schedule: planScheduleAfter(plan, days) }
    replacePlan(updated, toDateKey(startOfToday()))
    return mockRequest(updated)
  },

  /** Ends the active plan today; the first one up next starts. */
  endPlan: async (id: string): Promise<TrainingPlan> => {
    const plan = planById(id)
    if (plan.status !== "active") throw new Error(`Plan ${id} isn't active`)
    const today = toDateKey(startOfToday())
    const ended: TrainingPlan = { ...plan, status: "finished", endedOn: today, endedEarly: true }
    replacePlan(ended, today)
    return mockRequest(ended)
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

  /** Saves a finished workout session (1g), and moves the plan it came from on to its next day. */
  finishSession: async ({ finishedAt, pausedMs, ...session }: FinishedSession): Promise<WorkoutSession> => {
    // shortcut: in-memory mock (lost on reload); the API will own this. Saved by id, so sending one twice keeps one.
    const plan = PLANS.find((p) => p.id === session.planId)
    const saved: WorkoutLog = {
      ...session,
      minutes: Math.round((finishedAt - session.startedAt - pausedMs) / 60000),
      plan: plan?.name ?? null,
    }
    const same = SESSIONS.findIndex((s) => s.id === session.id)
    if (same === -1) SESSIONS.push(saved)
    else SESSIONS[same] = saved
    if (plan && session.planDay) replacePlan(advancePlan(plan, session.planDay, session.date), session.date)
    return mockRequest(summary(saved))
  },

  /** Every finished workout, newest first, without its sets (History's list). */
  getSessions: async (options?: RequestOptions): Promise<WorkoutSession[]> =>
    mockRequest(newestFirst().map(summary), options),

  /** The workouts done on `date`, with every set, in the order they were started. */
  getDaySessions: async (date: DateKey, options?: RequestOptions): Promise<WorkoutLog[]> =>
    mockRequest(
      newestFirst()
        .filter((s) => s.date === date)
        .reverse(),
      options,
    ),

  /** The last workout finished before `date`; null = none. */
  getLastSession: async (date: DateKey, options?: RequestOptions): Promise<WorkoutSession | null> =>
    mockRequest(lastBefore(newestFirst().map(summary), date), options),
}
