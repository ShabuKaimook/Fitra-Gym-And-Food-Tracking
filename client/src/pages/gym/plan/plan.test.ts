import { doneDays } from "@/services/WorkoutService/plans"
import type { PlanDay, TrainingPlan, WorkoutSession } from "@/services/WorkoutService/types/Workout"
import { toDateKey } from "@/utils/date"
import { describe, expect, test } from "bun:test"
import { daysLine, formatPlanDates, groupDays, planDates, planSessions, targetLabel } from "./plan"

const day = (name: string, ...ids: string[]): PlanDay => ({
  name,
  exercises: ids.map((exerciseId) => ({
    exerciseId,
    sets: 3,
    repsMin: 8,
    repsMax: 12,
    startWeight: 60,
    restSeconds: null,
  })),
})
const plan = (over: Partial<TrainingPlan> = {}): TrainingPlan => ({
  id: "p",
  name: "Plan",
  status: "active",
  weeks: 4,
  currentWeek: 3,
  nextDay: 2,
  schedule: [
    { fromWeek: 1, days: [day("A"), day("B"), day("C")] },
    { fromWeek: 3, days: [day("A"), day("B")] },
  ],
  rest: { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false },
  startDate: "2026-11-30",
  ...over,
})

test("dates: whole weeks from the start, or the day it ended", () => {
  const range = (p: TrainingPlan) => Object.values(planDates(p)).map(toDateKey)
  expect(range(plan({ weeks: 12 }))).toEqual(["2026-11-30", "2027-02-21"])
  const early = plan({ status: "finished", endedOn: "2026-12-10", endedEarly: true })
  expect(range(early)).toEqual(["2026-11-30", "2026-12-10"])
  expect(formatPlanDates(early)).toMatch(/^Ended Thu 10 Dec( 2026)?, week 3 of 4$/)
})

test("a range names a year once, and only when it isn't this one", () => {
  const year = new Date().getFullYear()
  const range = (startDate: string) => formatPlanDates(plan({ startDate, weeks: 8 }))
  expect(range(`${year}-03-02`)).not.toContain(String(year))
  expect(range(`${year + 1}-03-02`).match(/\d{4}/g)).toEqual([String(year + 1)])
  expect(range(`${year}-12-14`).match(/\d{4}/g)).toEqual([String(year + 1)])
  expect(range(`${year - 2}-12-14`).match(/\d{4}/g)).toEqual([String(year - 2), String(year - 1)])
})

test("planSessions counts the whole plan and what's behind it", () => {
  // Weeks 1–2: 3 a week, weeks 3–4: 2 a week. In week 3 with day 1 done.
  expect(planSessions(plan())).toEqual({ total: 10, done: 7 })
  expect(planSessions(plan({ status: "upcoming", currentWeek: 0, nextDay: 1 })).done).toBe(0)
  expect(planSessions(plan({ status: "finished", currentWeek: 4 })).done).toBe(10)
  expect(planSessions(plan({ status: "finished", endedEarly: true })).done).toBe(7)
})

test("done days: this plan's, this week's", () => {
  const log = (planId: string | null, week: number, d: number) =>
    ({ planId, planDay: planId ? { week, day: d } : null }) as WorkoutSession
  expect(doneDays(plan(), [log("p", 3, 1), log("p", 2, 2), log("other", 3, 2), log(null, 0, 0)])).toEqual(new Set([1]))
})

describe("days in words", () => {
  test("how many and their names", () => {
    expect(daysLine([day("Upper"), day("Lower"), day("Upper"), day("Lower")])).toBe("4 days, Upper, Lower")
    expect(daysLine([day("Full body A"), day("Full body B")])).toBe("2 days, Full body A, B")
    expect(daysLine([day("")])).toBe("1 day")
  })
  test("identical days are one group", () => {
    const groups = groupDays([day("Push", "bench"), day("Pull", "row"), day("Push", "bench"), day("Push", "dip")])
    expect(groups.map((g) => g.numbers)).toEqual([[1, 3], [2], [4]])
  })
  test("targets", () => {
    const [t] = day("A", "bench").exercises
    const bench = { weightUnit: "kg" } as never
    expect(targetLabel(t, bench)).toBe("3 × 8–12, 60 kg")
    expect(targetLabel({ ...t, startWeight: null, repsMax: 8 }, bench)).toBe("3 × 8")
    expect(targetLabel(t, { weightUnit: "level" } as never)).toBe("3 × 8–12, level 60")
  })
})
