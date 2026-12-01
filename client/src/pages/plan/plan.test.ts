import { describe, expect, test } from "bun:test"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { toDateKey } from "@/utils/date"
import { planDates } from "./plan"

const plan = (id: string, status: TrainingPlan["status"], weeks: number, currentWeek = 0): TrainingPlan => ({
  id,
  name: id,
  splitId: "s",
  split: "S",
  status,
  weeks,
  currentWeek,
  schedule: [],
})
const keys = (d?: { start: Date; end: Date }) => d && [toDateKey(d.start), toDateKey(d.end)]

describe("planDates", () => {
  const today = new Date(2026, 10, 30) // Mon 30 Nov 2026

  test("active plan started on the Monday currentWeek - 1 weeks back", () => {
    const dates = planDates([plan("a", "active", 12, 3)], today)
    expect(keys(dates.get("a"))).toEqual(["2026-11-16", "2027-02-07"])
  })

  test("upcoming plans follow one after another", () => {
    const dates = planDates([plan("a", "active", 2, 1), plan("b", "upcoming", 1), plan("c", "upcoming", 2)], today)
    expect(keys(dates.get("b"))).toEqual(["2026-12-14", "2026-12-20"])
    expect(keys(dates.get("c"))).toEqual(["2026-12-21", "2027-01-03"])
  })

  test("a plan's own start date wins", () => {
    const own = { ...plan("b", "upcoming", 1), setup: { startDate: "2027-01-04", rest: {} as never, targets: [] } }
    expect(keys(planDates([own], today).get("b"))).toEqual(["2027-01-04", "2027-01-10"])
  })

  test("with no active plan the first upcoming one starts next Monday", () => {
    const dates = planDates([plan("b", "upcoming", 1)], today)
    expect(keys(dates.get("b"))).toEqual(["2026-12-07", "2026-12-13"])
  })

  test("finished plans use their own dates, or get none", () => {
    const done = { ...plan("f", "finished", 8, 5), startedOn: "2026-07-06", endedOn: "2026-08-06" }
    const dates = planDates([done, plan("g", "finished", 4, 4)], today)
    expect(keys(dates.get("f"))).toEqual(["2026-07-06", "2026-08-06"])
    expect(dates.has("g")).toBe(false)
  })
})
