import { ROUTE_PATHS } from "@/constants/routePaths"
import { latestDays } from "@/services/WorkoutService/plans"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { z } from "zod"
import type { PlanSource } from "./partials/PlanForm/hooks/usePlanForm"
import { MAX_DAYS, MAX_DURATION } from "./partials/PlanForm/schema"
import { daysAWeek } from "./plan"

// A shared plan travels in the link itself, after the # (which browsers don't send to the server): name, length,
// rest and days, without weights or progress. Exercises the user made are written out in full, since whoever opens
// it doesn't have them. Arrays, not objects, keep the link short.
const text = z.string().max(300)
const reps = z.number().int().min(1).max(999)
const sharedExercise = z.object({
  id: text,
  name: text.min(1),
  muscle: text,
  secondary: z.array(text).max(20),
  equipment: text,
  record: z.enum(["weight-reps", "reps", "time"]),
  weightUnit: z.enum(["kg", "lb", "level"]).nullable(),
  howTo: z.string().max(5000),
})
const rest = z.number().int().min(15).max(600)
const shared = z.object({
  v: z.literal(1),
  name: text.max(60),
  weeks: z.number().int().min(1).max(MAX_DURATION.weeks),
  rest,
  /** [day name, [exercise id, sets, reps from, reps to, rest (null = the plan's)][]] */
  days: z
    .array(
      z.tuple([
        text.max(40),
        z.array(z.tuple([text, z.number().int().min(1).max(50), reps, reps, rest.nullable()])).max(50),
      ]),
    )
    .min(1)
    .max(MAX_DAYS),
  exercises: z.array(sharedExercise),
})

const KEY = "plan="

// base64url of the UTF-8 bytes: btoa alone can't take Thai, and + / = don't survive in a link.
const encode = (value: unknown) => {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}
const decode = (code: string): unknown => {
  const bytes = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

/** The link's path: New plan with this plan in it. */
export const sharePath = (plan: TrainingPlan, library: Exercise[]) => {
  const days = latestDays(plan)
  const used = new Set(days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))
  const value: z.input<typeof shared> = {
    v: 1,
    name: plan.name,
    weeks: plan.weeks,
    rest: plan.rest.seconds,
    days: days.map((d) => [
      d.name,
      d.exercises.map((e) => [e.exerciseId, e.sets, e.repsMin, e.repsMax, e.restSeconds]),
    ]),
    exercises: library
      .filter((e) => e.custom && used.has(e.id))
      // Not the photo: far too big for a link.
      .map(({ id, name, muscle, secondary, equipment, record, weightUnit, howTo }) => ({
        id,
        name,
        muscle,
        secondary,
        equipment,
        record,
        weightUnit,
        howTo,
      })),
  }
  return `${ROUTE_PATHS.PLAN_NEW}#${KEY}${encode(value)}`
}

/** The plan in a link's #; null = none, or one that can't be read. Exercises nobody knows are left out. */
export const fromShareHash = (hash: string, library: Exercise[]): PlanSource | null => {
  if (!hash.startsWith(`#${KEY}`)) return null
  try {
    const plan = shared.parse(decode(hash.slice(KEY.length + 1)))
    const exercises = plan.exercises.map((e) => ({ ...e, favourite: false, custom: true }))
    const known = new Set([...library, ...exercises].map((e) => e.id))
    return {
      key: "shared",
      title: plan.name,
      subtitle: daysAWeek(plan.days.length),
      plan: {
        name: plan.name,
        weeks: plan.weeks,
        rest: { seconds: plan.rest, autoStart: true, alertAtEnd: true, notifyAtEnd: false },
      },
      days: plan.days.map(([name, list]) => ({
        name,
        exercises: list
          .filter(([id], i) => known.has(id) && list.findIndex(([other]) => other === id) === i)
          .map(([exerciseId, sets, a, b, restSeconds]) => ({
            exerciseId,
            sets,
            repsMin: Math.min(a, b),
            repsMax: Math.max(a, b),
            startWeight: null,
            restSeconds,
          })),
      })),
      exercises,
    }
  } catch {
    return null
  }
}
