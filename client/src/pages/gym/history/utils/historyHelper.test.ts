import type { LoggedExercise, SetRecord, WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { exercisesVolume, setsVolume } from "@/utils/volume"
import { describe, expect, test } from "bun:test"
import {
  exerciseRemark,
  groupByWeek,
  hasRir,
  noSetsLabel,
  planLine,
  rirLabel,
  sessionsNear,
  setLabel,
  volumeNote,
} from "./historyHelper"

const set = (weight: number | null, reps: number, rir: number | null = null): SetRecord => ({ weight, reps, rir })
const exercise = (over: Partial<LoggedExercise> = {}): LoggedExercise => ({
  exerciseId: "bench-press",
  name: "Bench press",
  unit: "kg",
  skipped: false,
  added: false,
  note: "",
  sets: [set(60, 10, 3), set(57.5, 8, 0)],
  ...over,
})
const pullUp = exercise({ name: "Pull-up", unit: null, sets: [set(null, 8), set(null, 7)] })

describe("volume", () => {
  test("adds weight × reps; sets with no weight add nothing", () => {
    expect(setsVolume(exercise().sets)).toBe(1060)
    expect(exercisesVolume([exercise(), pullUp, exercise({ sets: [] })])).toBe(1060)
  })
  test("the note names what isn't in the total", () => {
    expect(volumeNote([exercise()])).toBe("Volume is weight × reps.")
    expect(volumeNote([exercise(), pullUp])).toEndWith("Pull-up has no weight, so it isn't in the total.")
    expect(volumeNote([pullUp, { ...pullUp, name: "Plank" }])).toEndWith(
      "Pull-up and Plank have no weight, so they aren't in the total.",
    )
    // Skipped whole: there's nothing to leave out.
    expect(volumeNote([exercise(), { ...pullUp, sets: [] }])).toBe("Volume is weight × reps.")
  })
})

describe("an exercise in words", () => {
  test("no sets: skipped, or just never logged", () => {
    expect(noSetsLabel(exercise({ sets: [], skipped: true }))).toBe("Skipped")
    expect(noSetsLabel(exercise({ sets: [] }))).toBe("No sets logged")
    expect(noSetsLabel(exercise({ skipped: true }))).toBeNull()
  })
  test("remarks", () => {
    expect(exerciseRemark(exercise())).toBe("")
    expect(exerciseRemark(exercise({ added: true, skipped: true }))).toBe("Added that day, Skipped the rest")
  })
  test("sets and RIR, 0 included", () => {
    expect(setLabel(set(57.5, 8))).toBe("57.5 × 8")
    expect(setLabel(set(null, 8))).toBe("8 reps")
    expect(rirLabel(set(60, 8, 0))).toBe("0 RIR")
    expect(rirLabel(set(60, 8))).toBe("No RIR")
    expect(hasRir(exercise({ sets: [set(60, 8, 0)] }))).toBe(true)
    expect(hasRir(pullUp)).toBe(false)
  })
})

test("the plan, when there is one", () => {
  const log = { plan: "Winter cut", planDay: { week: 3, day: 4 } } as WorkoutLog
  expect(planLine(log)).toBe("Winter cut, week 3 day 4")
  expect(planLine({ ...log, plan: null, planDay: null })).toBe("Not from a plan")
})

test("the list shows the ten workouts the day falls in", () => {
  // Newest first: 24 Dec down to 1 Dec, without the 5th.
  const sessions = Array.from({ length: 24 }, (_, i) => 24 - i)
    .filter((d) => d !== 5)
    .map((d) => ({
      date: `2026-12-${String(d).padStart(2, "0")}`,
      name: "Push day",
      minutes: 60,
      volume: 1,
      planId: null,
      planDay: null,
    }))
  const range = (date: string) => {
    const list = sessionsNear(sessions, date)
    return [list[0].date.slice(-2), list.at(-1)!.date.slice(-2)]
  }
  expect(range("2026-12-31")).toEqual(["24", "15"])
  expect(range("2026-12-15")).toEqual(["24", "15"])
  expect(range("2026-12-14")).toEqual(["14", "04"])
  expect(range("2026-12-05")).toEqual(["14", "04"]) // no workout that day
  expect(range("2026-11-01")).toEqual(["03", "01"]) // before the first one
  expect(sessionsNear([], "2026-12-05")).toEqual([])
})

test("workouts grouped by week", () => {
  const on = (date: string) => ({ date, name: "Push day", minutes: 60, volume: 1, planId: null, planDay: null })
  const today = new Date(2026, 11, 23)
  const weeks = groupByWeek(["2026-12-21", "2026-12-20", "2026-12-14", "2026-12-06", "2025-12-29"].map(on), today)
  expect(weeks.map((w) => [w.label, w.sessions.length])).toEqual([
    ["This week", 1],
    ["14 – 20 Dec", 2],
    ["30 Nov – 6 Dec", 1],
    ["29 Dec – 4 Jan", 1],
  ])
  expect(groupByWeek([on("2025-06-04")], today)[0].label).toBe("2 – 8 Jun 2025")
})
