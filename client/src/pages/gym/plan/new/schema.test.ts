import { expect, test } from "bun:test"
import { validate } from "@/hooks/useForm"
import { planSchema } from "./schema"

const rest = { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false }
const draft = { sets: 3, repsMin: "8", repsMax: "12", weight: "", rest: null }
const ok = {
  name: " Block ",
  splitId: "s",
  count: 8,
  unit: "weeks",
  startDate: "2026-12-14",
  rest,
  drafts: { "0:bench": draft },
}

test("trims the name and passes a valid plan", () => {
  expect(validate(planSchema, ok).data?.name).toBe("Block")
})

test("a draft box that is empty or not a number fails under its own path", () => {
  const r = validate(planSchema, { ...ok, drafts: { "0:bench": { ...draft, repsMin: "", weight: "1.2.3" } } })
  expect(Object.keys(r.errors ?? {})).toEqual(["drafts.0:bench.repsMin", "drafts.0:bench.weight"])
})

test("a blank name and a duration past the unit's cap fail", () => {
  expect(validate(planSchema, { ...ok, name: "  " }).errors?.name).toBe("Name is required")
  expect(validate(planSchema, { ...ok, unit: "months", count: 13 }).errors?.count).toBe("That's too long for a plan")
})
