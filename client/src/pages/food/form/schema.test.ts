import { expect, test } from "bun:test"
import { validate } from "@/hooks/useForm"
import { foodSchema } from "./schema"

const ok = {
  name: " Rice ",
  per: "100",
  unit: "g",
  calories: "130",
  protein: "",
  carbs: "28",
  fat: "",
  micros: { fiber: "" },
}

test("trims the name and turns text into numbers, blanks into null", () => {
  const r = validate(foodSchema, ok)
  expect(r.data).toEqual({
    name: "Rice",
    unit: "g",
    per: 100,
    image: undefined,
    nutrients: { calories: 130, protein: null, carbs: 28, fat: null, fiber: null },
  })
})

test("blank calories, spaces-only name and per 0 fail", () => {
  const r = validate(foodSchema, { ...ok, name: "   ", per: "0", calories: "" })
  expect(Object.keys(r.errors ?? {})).toEqual(["name", "per", "calories"])
})

test("a micro over the cap fails under its own path", () => {
  const r = validate(foodSchema, { ...ok, micros: { fiber: "10001" } })
  expect(r.errors?.["micros.fiber"]).toBe("At most 10000")
})
