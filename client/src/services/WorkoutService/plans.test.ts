import { describe, expect, test } from "bun:test"
import { advancePlan, daysForWeek, plannedFrom, planScheduleAfter, startNext, upNext } from "./plans"
import type { PlanDay, TrainingPlan } from "./types/Workout"

const target = (exerciseId: string) => ({
  exerciseId,
  sets: 3,
  repsMin: 8,
  repsMax: 12,
  startWeight: 60,
  restSeconds: null,
})
const day = (name: string, ...ids: string[]): PlanDay => ({ name, exercises: ids.map(target) })
const oldDays = [day("Upper", "bench-press"), day("Lower", "back-squat"), day("", "pull-up")]
const newDays = [day("Upper", "bench-press", "pull-up"), day("Lower", "back-squat")]
const plan = (over: Partial<TrainingPlan> = {}): TrainingPlan => ({
  id: "p",
  name: "Plan",
  status: "active",
  weeks: 8,
  currentWeek: 3,
  nextDay: 2,
  schedule: [{ fromWeek: 1, days: oldDays }],
  rest: { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false },
  startDate: "2026-12-07",
  ...over,
})

describe("planScheduleAfter", () => {
  const after = [
    { fromWeek: 1, days: oldDays },
    { fromWeek: 4, days: newDays },
  ]
  test("active: played weeks keep the old days, new days start next week", () => {
    expect(planScheduleAfter(plan(), newDays)).toEqual(after)
  })
  test("active, with nothing done this week: they start this week", () => {
    expect(planScheduleAfter(plan({ nextDay: 1 }), newDays)[1].fromWeek).toBe(3)
    expect(planScheduleAfter(plan({ nextDay: 1, currentWeek: 1 }), newDays)).toEqual([{ fromWeek: 1, days: newDays }])
  })
  test("active: a second edit in the same week replaces the first", () => {
    const once = plan({ schedule: planScheduleAfter(plan(), [day("Push", "bench-press")]) })
    expect(planScheduleAfter(once, newDays)).toEqual(after)
  })
  test("the same days again add nothing", () => {
    const p = plan({ schedule: after })
    expect(planScheduleAfter(p, structuredClone(newDays))).toBe(p.schedule)
  })
  test("upcoming: the new days are the whole plan; finished: unchanged", () => {
    expect(planScheduleAfter(plan({ status: "upcoming", currentWeek: 0, nextDay: 1 }), newDays)).toEqual([
      { fromWeek: 1, days: newDays },
    ])
    const done = plan({ status: "finished" })
    expect(planScheduleAfter(done, newDays)).toBe(done.schedule)
  })
  test("copies the days, so later edits don't leak in", () => {
    const days = structuredClone(newDays)
    const entry = planScheduleAfter(plan(), days)[1]
    days[0].exercises.pop()
    expect(entry.days[0].exercises).toHaveLength(2)
  })
})

describe("advancePlan", () => {
  const at = (p: TrainingPlan) => [p.currentWeek, p.nextDay]
  const today = "2026-12-24"
  test("the day after the one done, then Day 1 of the next week", () => {
    expect(at(advancePlan(plan(), { week: 3, day: 2 }, today))).toEqual([3, 3])
    expect(at(advancePlan(plan(), { week: 3, day: 3 }, today))).toEqual([4, 1])
  })
  test("never goes back: repeating a day or saving twice changes nothing", () => {
    const p = plan({ nextDay: 3 })
    expect(advancePlan(p, { week: 3, day: 1 }, today)).toBe(p)
    expect(advancePlan(p, { week: 3, day: 2 }, today)).toBe(p)
    expect(advancePlan(p, { week: 2, day: 3 }, today)).toBe(p)
  })
  test("the last workout finishes the plan", () => {
    const p = advancePlan(plan({ currentWeek: 8, nextDay: 3 }), { week: 8, day: 3 }, today)
    expect(p).toMatchObject({ status: "finished", currentWeek: 8, endedOn: today })
    expect(p.endedEarly).toBeUndefined()
  })
  test("counts the days of the week it was done in", () => {
    const p = plan({ schedule: planScheduleAfter(plan(), newDays), currentWeek: 4, nextDay: 2 })
    expect(at(advancePlan(p, { week: 4, day: 2 }, today))).toEqual([5, 1])
  })
  test("only an active plan moves", () => {
    const done = plan({ status: "finished" })
    expect(advancePlan(done, { week: 3, day: 2 }, today)).toBe(done)
  })
})

describe("startNext", () => {
  const waiting = (id: string, startDate: string) =>
    plan({ id, status: "upcoming", currentWeek: 0, nextDay: 1, startDate })
  const later = waiting("later", "2027-03-01")
  const sooner = waiting("sooner", "2027-01-04")
  test("the soonest one starts today when none is running", () => {
    const [a, b] = startNext([later, sooner], "2026-12-24")
    expect(a).toBe(later)
    expect(b).toMatchObject({ status: "active", currentWeek: 1, nextDay: 1, startDate: "2026-12-24" })
  })
  test("nothing changes while one runs, or with none waiting", () => {
    const plans = [plan(), sooner]
    expect(startNext(plans, "2026-12-24")).toBe(plans)
    expect(startNext([], "2026-12-24")).toEqual([])
    expect(upNext([later, plan(), sooner]).map((p) => p.id)).toEqual(["sooner", "later"])
  })
})

describe("plannedFrom", () => {
  test("the next day, with its targets and where it is in the plan", () => {
    const w = plannedFrom(plan(), [], "2026-12-24")!
    expect(w).toMatchObject({ name: "Lower", planId: "p", planDay: { week: 3, day: 2 }, date: "2026-12-24" })
    expect(w.exercises[0]).toEqual({
      exerciseId: "back-squat",
      name: "back-squat",
      sets: 3,
      reps: "8–12",
      restSeconds: 90,
      startWeight: 60,
    })
    // 3 min to set up + 3 × (45 + 90) s = 9.75 min.
    expect(w.minutes).toBe(10)
  })
  test("another day, an unnamed one, and one that isn't there", () => {
    expect(plannedFrom(plan(), [], "2026-12-24", 3)?.name).toBe("Day 3")
    expect(plannedFrom(plan(), [], "2026-12-24", 9)).toBeNull()
  })
})

test("daysForWeek takes the newest entry that has started", () => {
  const p = plan({ schedule: planScheduleAfter(plan(), newDays) })
  expect(daysForWeek(p, 3)).toEqual(oldDays)
  expect(daysForWeek(p, 4)).toEqual(newDays)
})
