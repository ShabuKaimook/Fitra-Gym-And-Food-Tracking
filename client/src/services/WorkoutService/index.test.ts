import { describe, expect, test } from "bun:test"
import { WorkoutService } from "."
import type { FinishedSession } from "./types/Workout"

const free = (id: string, startedAt: number): FinishedSession => ({
  id,
  startedAt,
  finishedAt: startedAt + 40 * 60_000,
  pausedMs: 10 * 60_000,
  date: "2027-01-05",
  name: id,
  planId: null,
  planDay: null,
  exercises: [],
})

describe("finishSession", () => {
  test("the previous sets are the later session's", async () => {
    const lifted = (weight: number) => [
      {
        exerciseId: "same-day",
        name: "Row",
        unit: "kg" as const,
        skipped: false,
        added: false,
        note: "",
        sets: [{ weight, reps: 10, rir: null }],
      },
    ]
    await WorkoutService.finishSession({ ...free("late", 4_000_000), date: "2027-01-06", exercises: lifted(60) })
    await WorkoutService.finishSession({ ...free("early", 3_000_000), date: "2027-01-06", exercises: lifted(50) })
    expect((await WorkoutService.getPreviousSets(["same-day"]))["same-day"][0].weight).toBe(60)
  })

  test("keeps both of a day's sessions, once each, latest first, and leaves the plan alone", async () => {
    const before = await WorkoutService.getActivePlan()
    await WorkoutService.finishSession(free("morning", 1_000_000))
    await WorkoutService.finishSession(free("evening", 2_000_000))
    await WorkoutService.finishSession(free("morning", 1_000_000))

    const day = (await WorkoutService.getSessions()).filter((s) => s.date === "2027-01-05")
    expect(day.map((s) => [s.id, s.minutes])).toEqual([
      ["evening", 30],
      ["morning", 30],
    ])
    expect((await WorkoutService.getDaySessions("2027-01-05")).map((s) => s.id)).toEqual(["morning", "evening"])
    expect(await WorkoutService.getActivePlan()).toEqual(before)
  })
})
