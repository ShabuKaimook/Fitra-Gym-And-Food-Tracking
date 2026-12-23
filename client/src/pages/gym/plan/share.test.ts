import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { expect, test } from "bun:test"
import { fromShareHash, sharePath } from "./share"

const exercise = (id: string, custom = false): Exercise => ({
  id,
  name: id === "mine" ? "ท่าของฉัน" : id,
  muscle: "Back",
  secondary: [],
  equipment: "Cable",
  record: "weight-reps",
  weightUnit: "kg",
  howTo: "",
  favourite: true,
  custom,
  photo: "data:image/png;base64,xxxx",
})
const target = (exerciseId: string, startWeight: number | null) => ({
  exerciseId,
  sets: 4,
  repsMin: 6,
  repsMax: 10,
  startWeight,
  restSeconds: 120,
})
const plan: TrainingPlan = {
  id: "p",
  name: "แผนหน้าหนาว – 1",
  status: "active",
  weeks: 12,
  currentWeek: 4,
  nextDay: 2,
  schedule: [{ fromWeek: 1, days: [{ name: "Pull", exercises: [target("row", 60), target("mine", 20)] }] }],
  rest: { seconds: 75, autoStart: false, alertAtEnd: true, notifyAtEnd: true },
  startDate: "2026-11-30",
}
const hashOf = (path: string) => path.slice(path.indexOf("#"))

test("a plan survives the trip, in Thai too, without weights", () => {
  const path = sharePath(plan, [exercise("row"), exercise("mine", true), exercise("other", true)])
  expect(path).toMatch(/^\/gym\/plans\/new#plan=[\w-]+$/)
  const got = fromShareHash(hashOf(path), [exercise("row")])!
  expect(got).toMatchObject({ title: plan.name, subtitle: "1 day a week", plan: { weeks: 12, rest: { seconds: 75 } } })
  expect(got.days).toEqual([{ name: "Pull", exercises: [target("row", null), target("mine", null)] }])
  // Only the user's own exercises that the plan uses come along, without photos.
  expect(got.exercises).toHaveLength(1)
  expect(got.exercises![0]).toMatchObject({ id: "mine", name: "ท่าของฉัน", custom: true, favourite: false })
  expect(got.exercises![0].photo).toBeUndefined()
})

test("exercises nobody knows are left out", () => {
  const path = sharePath(plan, [])
  expect(fromShareHash(hashOf(path), [exercise("row")])!.days[0].exercises.map((e) => e.exerciseId)).toEqual(["row"])
})

test("a link that can't be read is no plan", () => {
  const bad = (value: unknown) => fromShareHash(`#plan=${btoa(JSON.stringify(value))}`, [])
  expect(fromShareHash("", [])).toBeNull()
  expect(fromShareHash("#plan=%%%", [])).toBeNull()
  expect(bad({ v: 1, name: "x" })).toBeNull()
  expect(bad({ v: 1, name: "x", weeks: 9999, rest: 90, days: [["a", []]], exercises: [] })).toBeNull()
})
