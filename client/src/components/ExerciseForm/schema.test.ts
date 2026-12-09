import { expect, test } from "bun:test"
import { validate } from "@/hooks/useForm"
import { exerciseSchema } from "./schema"

const ok = {
  name: " Row ",
  muscle: "Back",
  secondary: [],
  equipment: "Machine",
  record: "weight-reps",
  weightUnit: "kg",
  howTo: "  pull  ",
  photo: undefined,
}

test("trims text and keeps the weight unit when sets record weight", () => {
  const r = validate(exerciseSchema, ok)
  expect(r.data?.name).toBe("Row")
  expect(r.data?.howTo).toBe("pull")
  expect(r.data?.weightUnit).toBe("kg")
})

test("drops the weight unit for other record types, and rejects a spaces-only name", () => {
  expect(validate(exerciseSchema, { ...ok, record: "reps" }).data?.weightUnit).toBeNull()
  expect(validate(exerciseSchema, { ...ok, name: "   " }).errors?.name).toBe("Name is required")
})
