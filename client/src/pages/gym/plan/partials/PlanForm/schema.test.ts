import { validate } from "@/hooks/useForm"
import type { PlanDay } from "@/services/WorkoutService/types/Workout"
import { describe, expect, test } from "bun:test"
import { badDay, copyDayTo, newExercise, toDrafts, toPlanDays } from "./drafts"
import { planSchema } from "./schema"

const days = [
  { name: " Upper ", exercises: [{ ...newExercise("bench"), sets: 4, startWeight: 62.5, rest: 120 }] },
  { name: "", exercises: [newExercise("squat"), newExercise("lunge")] },
]
const ok = {
  name: " Block ",
  count: 8,
  unit: "weeks",
  startDate: "2026-12-14",
  rest: { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false },
  days,
}
const errors = (values: unknown, minWeeks?: number) => validate(planSchema(minWeeks), values).errors ?? {}

describe("planSchema", () => {
  test("trims the names and passes a valid plan", () => {
    const { data } = validate(planSchema(), ok)
    expect([data?.name, data?.days[0].name]).toEqual(["Block", "Upper"])
  })
  test("a blank name and a duration past the unit's cap fail", () => {
    expect(errors({ ...ok, name: "  " }).name).toBe("Name is required")
    expect(errors({ ...ok, unit: "months", count: 13 }).count).toBe("That's too long for a plan")
  })
  test("a running plan can't end before the week it's in", () => {
    expect(errors({ ...ok, count: 3 }, 4).count).toBe("This plan is already in week 4")
    expect(errors({ ...ok, count: 1, unit: "months" }, 4)).toEqual({})
  })
  test("says which day has no exercises", () => {
    const empty = errors({ ...ok, days: [days[0], { name: "Legs", exercises: [] }] })
    expect(empty).toEqual({ "days.1.exercises": "Day 2 has no exercises" })
    expect(badDay(empty)).toBe(1)
    expect(badDay(errors({ ...ok, name: "" }))).toBeUndefined()
  })
})

describe("drafts", () => {
  test("to a plan's days and back", () => {
    const plan: PlanDay[] = [
      {
        name: "Upper",
        exercises: [{ exerciseId: "bench", sets: 4, repsMin: 8, repsMax: 12, startWeight: 62.5, restSeconds: 120 }],
      },
    ]
    expect(toPlanDays([days[0]])).toEqual(plan)
    // Unchanged days must compare equal, key order included: that's how saving knows they didn't change.
    expect(JSON.stringify(toPlanDays(toDrafts(plan)))).toBe(JSON.stringify(plan))
  })
  test("copying a day takes its name, exercises and targets", () => {
    const copied = copyDayTo(days, 0, [1, 2])
    expect(copied).toEqual([days[0], days[0], days[0]])
    copied[1].exercises[0].sets = 9
    expect(days[0].exercises[0].sets).toBe(4)
    expect(copied[2].exercises[0].sets).toBe(4)
    expect(copyDayTo(days, 1, [0])).toEqual([days[1], days[1]])
  })
})
