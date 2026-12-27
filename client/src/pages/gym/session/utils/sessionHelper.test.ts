import { describe, expect, test } from "bun:test"
import { MAX_SETS } from "@/constants/exercise"
import type { Exercise, PlannedWorkout } from "@/services/WorkoutService/types/Workout"
import {
  activeMs,
  allDone,
  freeSession,
  formatClock,
  formatElapsed,
  fromSaved,
  initSession,
  isSetLocked,
  minReps,
  placeholderFor,
  previousLabel,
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
  planId: "ppl",
  planDay: { week: 3, day: 1 },
  exercises: [
    { exerciseId: "bench-press", name: "Bench press", sets: 2, reps: "8–12", restSeconds: 120, startWeight: 50 },
    { exerciseId: "pull-up", name: "Pull-up", sets: 1, reps: "6–10", restSeconds: 0, startWeight: null },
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
const log = (ex: number, set: number) => ({ type: "logSet", ex, set, weight: "60", reps: "10", rir: "2" }) as const

describe("initSession", () => {
  test("one empty set per planned set; the unit follows the library, kg when unknown", () => {
    const s = start()
    expect(s.exercises[0].sets).toHaveLength(2)
    expect(s.exercises[0].unit).toBe("kg")
    expect(s.exercises[1].unit).toBeNull()
  })
})

describe("start", () => {
  test("sets the start time once", () => {
    const waiting = initSession(workout, lib, 0)
    const running = sessionReducer(waiting, { type: "start", now: 5000 })
    expect(running.startedAt).toBe(5000)
    expect(sessionReducer(running, { type: "start", now: 9000 }).startedAt).toBe(5000)
  })
})

describe("log a set", () => {
  test("saves the numbers, picks the next open set and asks about rest without starting it", () => {
    const s = sessionReducer(start(), log(0, 0))
    expect(s.exercises[0].sets[0]).toEqual({ weight: "60", reps: "10", rir: "2", done: true })
    expect(s.exercises[0].picked).toBe(1)
    expect(s.restAsk).toEqual({ ex: 0, set: 0, seconds: 120 })
    expect(s.rest).toBeNull()
  })
  test("a set is locked until the one before it is logged, in its own exercise only", () => {
    const pick = (ex: number, set: number) => ({ type: "pickSet", ex, set }) as const
    let s = start()
    expect(sessionReducer(s, pick(0, 1))).toBe(s)
    expect(sessionReducer(s, pick(1, 0)).current).toBe(1)
    s = sessionReducer(s, log(0, 0))
    expect(isSetLocked(s.exercises[0].sets, 1)).toBe(false)
    // Back to the logged one to correct it, then on again.
    s = sessionReducer(s, pick(0, 0))
    expect(s.exercises[0].picked).toBe(0)
    expect(sessionReducer(s, pick(0, 1)).exercises[0].picked).toBe(1)
  })
  test("correcting a logged set changes its numbers only", () => {
    let s = sessionReducer(start(), log(0, 0))
    s = sessionReducer(sessionReducer(s, { type: "restStart", now: 5000 }), { type: "pickSet", ex: 0, set: 0 })
    const fixed = sessionReducer(s, { ...log(0, 0), weight: "62.5" })
    expect(fixed.exercises[0].sets[0].weight).toBe("62.5")
    expect(fixed.exercises[0].picked).toBe(0)
    expect(fixed.restAsk).toBeNull()
    expect(fixed.rest).toEqual(s.rest)
  })
  test("finishing an exercise moves on to the next one still to do", () => {
    const s = sessionReducer(sessionReducer(start(), log(0, 0)), log(0, 1))
    expect(s.current).toBe(1)
  })
  test("doesn't ask about rest after an exercise planned with none", () => {
    expect(sessionReducer(start(), log(1, 0)).restAsk).toBeNull()
  })
})

describe("add and remove set", () => {
  test("a set added once all are done is picked", () => {
    let s = sessionReducer(sessionReducer(start(), log(0, 0)), log(0, 1))
    s = sessionReducer(s, { type: "addSet", ex: 0 })
    expect(s.exercises[0].picked).toBe(2)
  })
  test("stops at the most sets an exercise can have", () => {
    let s = start()
    for (let i = 0; i < MAX_SETS + 5; i++) s = sessionReducer(s, { type: "addSet", ex: 0 })
    expect(s.exercises[0].sets).toHaveLength(MAX_SETS)
  })
  test("removes that set but always keeps one, and the picked set still exists", () => {
    let s = sessionReducer(start(), log(0, 0))
    expect(s.exercises[0].picked).toBe(1)
    s = sessionReducer(s, { type: "removeSet", ex: 0, set: 1 })
    expect(s.exercises[0].sets).toHaveLength(1)
    expect(s.exercises[0].picked).toBe(0)
    expect(sessionReducer(s, { type: "removeSet", ex: 0, set: 0 })).toBe(s)
  })
  test("the rest question keeps naming the set just logged, and goes when that set is removed", () => {
    const asked = sessionReducer(sessionReducer(start(), log(0, 0)), log(0, 1))
    const remove = (ex: number, set: number) =>
      sessionReducer(sessionReducer(asked, { type: "addSet", ex: 1 }), { type: "removeSet", ex, set }).restAsk
    expect(remove(0, 0)).toEqual({ ex: 0, set: 0, seconds: 120 })
    expect(remove(0, 1)).toBeNull()
    expect(remove(1, 0)).toEqual({ ex: 0, set: 1, seconds: 120 })
  })
  test("removing the last open set finishes the exercise and moves on", () => {
    const s = sessionReducer(sessionReducer(start(), log(0, 0)), { type: "removeSet", ex: 0, set: 1 })
    expect(s.current).toBe(1)
  })
})

describe("rest", () => {
  test("starts from the plan's time when asked to; Not now drops the question", () => {
    const asked = sessionReducer(start(), log(0, 0))
    const s = sessionReducer(asked, { type: "restStart", now: 5000 })
    expect(s.rest).toEqual({ endsAt: 125000, seconds: 120 })
    expect(s.restAsk).toBeNull()
    expect(sessionReducer(asked, { type: "restSkip" })).toMatchObject({ rest: null, restAsk: null })
  })
  test("±15 moves the end; going past now ends it", () => {
    let s = sessionReducer(sessionReducer(start(), log(0, 0)), { type: "restStart", now: 0 })
    s = sessionReducer(s, { type: "restAdjust", seconds: 15, now: 0 })
    expect(s.rest).toEqual({ endsAt: 135000, seconds: 135 })
    s = sessionReducer(s, { type: "restAdjust", seconds: -15, now: 125000 })
    expect(s.rest).toBeNull()
  })
  test("restLeft counts down from timestamps and stops at 0", () => {
    const rest = { endsAt: 10000, seconds: 10 }
    expect(restLeft(rest, 1500)).toBe(9)
    expect(restLeft(rest, 20000)).toBe(0)
    expect(restLeft(rest, -500)).toBe(10) // the clock is behind: not 11
    expect(restLeft(null, 0)).toBe(0)
  })
})

describe("skip, add set, progress, finish", () => {
  test("a skipped exercise leaves the progress count and saves no sets", () => {
    let s = sessionReducer(start(), { type: "addSet", ex: 0 })
    expect(setProgress(s)).toEqual({ done: 0, total: 4 })
    s = sessionReducer(s, { type: "skip", ex: 1 })
    expect(setProgress(s)).toEqual({ done: 0, total: 3 })
    s = sessionReducer(s, log(0, 0))
    const f = toFinished(s, workout.date, 9000)
    expect(f.exercises[0].sets).toEqual([{ weight: 60, reps: 10, rir: 2 }])
    expect(f.exercises[1]).toMatchObject({ skipped: true, sets: [] })
    expect(f.finishedAt - f.startedAt).toBe(8000)
  })
})

describe("RIR", () => {
  const saved = (rir: string) =>
    toFinished(sessionReducer(start(), { ...log(0, 0), rir }), workout.date, 9000).exercises[0].sets[0].rir
  test("0 is a real answer; left out is none", () => {
    expect(saved("0")).toBe(0)
    expect(saved("3")).toBe(3)
    expect(saved("")).toBeNull()
  })
  test("a workout started before RIR existed still saves", () => {
    const s = sessionReducer(start(), log(0, 0))
    delete s.exercises[0].sets[0].rir
    expect(toFinished(s, workout.date, 9000).exercises[0].sets).toEqual([{ weight: 60, reps: 10, rir: null }])
  })
  test("last session's set in words", () => {
    expect(previousLabel({ weight: 57.5, reps: 8, rir: 0 }, "kg")).toBe("57.5 kg × 8, 0 RIR")
    expect(previousLabel({ weight: null, reps: 8, rir: null }, null)).toBe("8 reps")
  })
})

test("Finish keeps each exercise's name, unit and whether it was added", () => {
  const s = sessionReducer(start(), { type: "addExercises", exercises: [lib.get("pull-up")!] })
  const f = toFinished(s, workout.date, 9000)
  expect(f).toMatchObject({ date: "2026-11-23", name: "Push day", planId: "ppl", planDay: { week: 3, day: 1 } })
  expect(f.exercises[0]).toMatchObject({ name: "Bench press", unit: "kg", added: false })
  expect(f.exercises[2]).toMatchObject({ name: "Pull-up", unit: null, added: true })
})

describe("skip after some sets", () => {
  test("the sets already done still count and are saved", () => {
    const s = sessionReducer(sessionReducer(start(), log(0, 0)), { type: "skip", ex: 0 })
    expect(setProgress(s)).toEqual({ done: 1, total: 2 })
    expect(toFinished(s, workout.date, 9000).exercises[0]).toMatchObject({
      skipped: true,
      sets: [{ weight: 60, reps: 10, rir: 2 }],
    })
  })
})

test("a workout saved before it kept its plan still opens, and finishes without one", () => {
  const old: Partial<SessionState> = sessionReducer(start(), log(0, 0))
  delete old.name
  delete old.planId
  delete old.planDay
  const s = fromSaved(old)!
  expect(toFinished(s, "2026-11-23", 9000)).toMatchObject({ name: "Workout", planId: null, planDay: null })
  expect(fromSaved(start())!.name).toBe("Push day")
  expect(fromSaved(null)).toBeNull()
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
    expect(placeholderFor(ex, undefined)).toEqual({ weight: "50", reps: "8" })
    expect(placeholderFor(ex, { weight: 57.5, reps: 8, rir: 2 })).toEqual({ weight: "57.5", reps: "8" })
  })
})

describe("pause", () => {
  const paused = sessionReducer(start(), { type: "pause", now: 5000 })

  test("time paused is not worked time, also after resuming", () => {
    expect(activeMs(paused, 60_000)).toBe(4000)
    const resumed = sessionReducer(paused, { type: "resume", now: 60_000 })
    expect(activeMs(resumed, 62_000)).toBe(6000)
    expect(toFinished(resumed, workout.date, 62_000).pausedMs).toBe(55_000)
  })

  test("finishing while paused leaves the running pause out", () => {
    expect(toFinished(paused, workout.date, 9000).pausedMs).toBe(4000)
  })

  test("no set is logged while paused", () => {
    expect(sessionReducer(paused, log(0, 0))).toBe(paused)
  })
})

describe("allDone", () => {
  test("true once every exercise is done or skipped, with something lifted", () => {
    const one = sessionReducer(sessionReducer(start(), log(0, 0)), log(0, 1))
    expect(allDone(one)).toBe(false)
    expect(allDone(sessionReducer(one, { type: "skip", ex: 1 }))).toBe(true)
  })

  test("an empty free session is not done", () => {
    expect(allDone(freeSession())).toBe(false)
  })
})
