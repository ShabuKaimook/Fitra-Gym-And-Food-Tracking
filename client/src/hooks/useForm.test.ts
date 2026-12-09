import { describe, expect, test } from "bun:test"
import { z } from "zod"
import { getIn, isDirty, setIn, validate } from "./useForm"

const schema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  reps: z.object({ min: z.coerce.number(), max: z.coerce.number() }).refine((r) => r.min <= r.max, {
    path: ["min"],
    message: "Min must be at most max",
  }),
})

describe("getIn / setIn", () => {
  test("reads and writes nested paths without mutating", () => {
    const a = { days: [{ name: "Push" }, null] }
    const b = setIn(a, "days.0.name", "Pull")
    expect(getIn(b, "days.0.name")).toBe("Pull")
    expect(a.days[0]?.name).toBe("Push")
    expect(Array.isArray(b.days)).toBe(true)
  })
  test("creates missing containers", () => {
    expect(setIn({}, "a.b", 1)).toEqual({ a: { b: 1 } })
    expect(setIn({}, "list.1", "x")).toEqual({ list: [undefined, "x"] })
  })
  test("missing path reads undefined", () => {
    expect(getIn({ a: null }, "a.b.c")).toBeUndefined()
  })
})

describe("isDirty", () => {
  test("same data is clean, changed data is dirty", () => {
    expect(isDirty({ a: [1, 2] }, { a: [1, 2] })).toBe(false)
    expect(isDirty({ a: [1, 2] }, { a: [1, 3] })).toBe(true)
  })
})

describe("validate", () => {
  test("returns the parsed payload: trimmed and converted", () => {
    const r = validate(schema, { name: "  Push  ", reps: { min: "8", max: "12" } })
    expect(r.data).toEqual({ name: "Push", reps: { min: 8, max: 12 } })
    expect(r.errors).toBeUndefined()
  })
  test("one message per field path", () => {
    const r = validate(schema, { name: "   ", reps: { min: "8", max: "12" } })
    expect(r.errors).toEqual({ name: "Name is required" })
  })
  test("cross-field rules land on the path they name", () => {
    const r = validate(schema, { name: "x", reps: { min: "12", max: "8" } })
    expect(r.errors).toEqual({ "reps.min": "Min must be at most max" })
  })
})
