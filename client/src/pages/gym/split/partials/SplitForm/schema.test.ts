import { expect, test } from "bun:test"
import { validate } from "@/hooks/useForm"
import { splitSchema } from "./schema"

const day = (name = "") => ({ name, exerciseIds: ["a"] })
const week = [day("Upper"), null, day(), null, null, null, null]

test("trims the name and gives unnamed days the label they show", () => {
  const r = validate(splitSchema, { name: " Mine ", schedule: "fixed", days: week })
  expect(r.data?.name).toBe("Mine")
  expect(r.data?.days.map((d) => d?.name)).toEqual([
    "Upper",
    undefined,
    "Day 2",
    undefined,
    undefined,
    undefined,
    undefined,
  ])
})

test("a blank name and a week with no training day both fail", () => {
  expect(validate(splitSchema, { name: "  ", schedule: "fixed", days: week }).errors?.name).toBe("Name is required")
  expect(validate(splitSchema, { name: "x", schedule: "fixed", days: Array(7).fill(null) }).errors?.days).toBe(
    "Pick at least one training day",
  )
})
