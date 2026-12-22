import { describe, expect, test } from "bun:test"
import type { Exercise, PlannedWorkout } from "@/services/WorkoutService/types/Workout"
import {
  formatClock,
  formatElapsed,
  initSession,
  minReps,
  placeholderFor,
  restLeft,
  sessionReducer,
  setProgress,
  toFinished,
  type SessionState,
} from "./sessionHelper"

const workout: PlannedWorkout = {
  date: "2026-11-23",
  name: "Push day",
  minutes: 55,
  planDay: { week: 3, day: 1 },
  exercises: [
    { exerciseId: "bench-press", name: "Bench press", sets: 2, reps: "8–12", restSeconds: 120 },
    { exerciseId: "pull-up", name: "Pull-up", sets: 1, reps: "6–10", restSeconds: 0 },
  ],
}
const lib = new Map<string, Exercise>([
  [
    "pull-up",
    {
      id: "pull-up",
      name: "Pull-up",
      muscle: "Back",
      secondary: [],
      equipment: "Bodyweight",
      record: "reps",
      weightUnit: null,
      howTo: "",
      favourite: false,
      custom: false,
    },
  ],
])
const start = (): SessionState => initSession(workout, lib, 1000)
const ph = { weight: "60", reps: "10" }

describe("initSession", () => {
  test("one empty set per planned set; the unit follows the library, kg when unknown", () => {
    const s = start()
    expect(s.exercises[0].sets).toHaveLength(2)
    expect(s.exercises[0].unit).toBe("kg")
    expect(s.exercises[1].unit).toBeNull()
  })
})

describe("toggle", () => {
  test("ticking an empty set fills it from the placeholder and starts the rest", () => {
    const s = sessionReducer(start(), { type: "toggle", ex: 0, set: 0, now: 5000, placeholder: ph })
    expect(s.exercises[0].sets[0]).toEqual({ weight: "60", reps: "10", done: true })
    expect(s.rest).toEqual({ endsAt: 125000, seconds: 120, planSeconds: 120 })
  })
  test("typed numbers win over the placeholder", () => {
    let s = sessionReducer(start(), { type: "edit", ex: 0, set: 0, field: "weight", value: "62.5" })
    s = sessionReducer(s, { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    expect(s.exercises[0].sets[0].weight).toBe("62.5")
  })
  test("unticking keeps the numbers and doesn't start a rest", () => {
    let s = sessionReducer(start(), { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    s = sessionReducer({ ...s, rest: null }, { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    expect(s.exercises[0].sets[0]).toEqual({ weight: "60", reps: "10", done: false })
    expect(s.rest).toBeNull()
  })
  test("finishing an exercise moves on to the next one still to do", () => {
    let s = sessionReducer(start(), { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    s = sessionReducer(s, { type: "toggle", ex: 0, set: 1, now: 0, placeholder: ph })
    expect(s.current).toBe(1)
  })
  test("no rest after an exercise planned with none", () => {
    const s = sessionReducer(start(), { type: "toggle", ex: 1, set: 0, now: 0, placeholder: ph })
    expect(s.rest).toBeNull()
  })
})

describe("remove set", () => {
  test("removes that set but always keeps one", () => {
    let s = sessionReducer(start(), { type: "edit", ex: 0, set: 1, field: "reps", value: "7" })
    s = sessionReducer(s, { type: "removeSet", ex: 0, set: 0 })
    expect(s.exercises[0].sets).toEqual([{ weight: "", reps: "7", done: false }])
    expect(sessionReducer(s, { type: "removeSet", ex: 0, set: 0 })).toBe(s)
  })
  test("removing the last open set finishes the exercise and moves on", () => {
    let s = sessionReducer(start(), { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    s = sessionReducer(s, { type: "removeSet", ex: 0, set: 1 })
    expect(s.current).toBe(1)
  })
})

describe("rest", () => {
  test("±15 moves the end; going past now ends it", () => {
    let s = sessionReducer(start(), { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    s = sessionReducer(s, { type: "restAdjust", seconds: 15, now: 0 })
    expect(s.rest?.endsAt).toBe(135000)
    expect(s.rest?.seconds).toBe(135)
    s = sessionReducer(s, { type: "restAdjust", seconds: -15, now: 125000 })
    expect(s.rest).toBeNull()
  })
  test("restLeft counts down from timestamps and stops at 0", () => {
    const rest = { endsAt: 10000, seconds: 10, planSeconds: 10 }
    expect(restLeft(rest, 1500)).toBe(9)
    expect(restLeft(rest, 20000)).toBe(0)
    expect(restLeft(null, 0)).toBe(0)
  })
})

describe("skip, add set, progress, finish", () => {
  test("a skipped exercise leaves the progress count and saves no sets", () => {
    let s = sessionReducer(start(), { type: "addSet", ex: 0 })
    expect(setProgress(s)).toEqual({ done: 0, total: 4 })
    s = sessionReducer(s, { type: "skip", ex: 1 })
    expect(setProgress(s)).toEqual({ done: 0, total: 3 })
    s = sessionReducer(s, { type: "toggle", ex: 0, set: 0, now: 0, placeholder: ph })
    const f = toFinished(s, workout, 9000)
    expect(f.exercises[0].sets).toEqual([{ weight: 60, reps: 10 }])
    expect(f.exercises[1]).toMatchObject({ skipped: true, sets: [] })
    expect(f.finishedAt - f.startedAt).toBe(8000)
  })
})

describe("add exercise", () => {
  test("adds at the end with 3 empty sets and no target, and shows it next", () => {
    const s = sessionReducer(start(), { type: "addExercises", exercises: [lib.get("pull-up")!] })
    expect(s.exercises).toHaveLength(3)
    expect(s.exercises[2]).toMatchObject({ exerciseId: "pull-up", added: true, reps: "", unit: null })
    expect(s.exercises[2].sets).toHaveLength(3)
    expect(s.current).toBe(2)
  })
})

describe("formatting", () => {
  test("clocks and placeholders", () => {
    expect(formatClock(84)).toBe("1:24")
    expect(formatElapsed(2538000)).toBe("00:42:18")
    expect(minReps("8–12")).toBe("8")
    const ex = start().exercises[0]
    expect(placeholderFor(ex, undefined)).toEqual({ weight: "", reps: "8" })
    expect(placeholderFor(ex, { weight: 57.5, reps: 8 })).toEqual({ weight: "57.5", reps: "8" })
  })
})
