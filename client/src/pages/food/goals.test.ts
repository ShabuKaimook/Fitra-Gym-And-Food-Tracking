import { FoodService } from "@/services/FoodService"
import { describe, expect, it } from "bun:test"
import { fromDraft, targetFor, toDraft, trackedMicros } from "./goals"

describe("goals", () => {
  it("treats a blank goal as not tracked, and drops a micro with no amount", async () => {
    const before = await FoodService.getGoals()
    const draft = toDraft(before)
    const after = fromDraft({ ...draft, protein: "", micros: { fiber: "25", zinc: "" } }, before)
    expect(after.protein).toBeNull()
    expect(after.micros).toEqual({ fiber: 25 })
  })

  it("prefers the day's own target and reads 0 as none", () => {
    expect(targetFor(1800, 2200)).toBe(1800)
    expect(targetFor(undefined, 2200)).toBe(2200)
    expect(targetFor(0, 2200)).toBeNull()
  })

  it("lists only micros with a goal, with no data as 0", async () => {
    const goals = { ...(await FoodService.getGoals()), micros: { sugar: 40 } }
    expect(trackedMicros(goals, []).map((m) => [m.label, m.value, m.target])).toEqual([["Sugar", 0, 40]])
  })

  it("applies new goals from the given day on, and lists that day's food", async () => {
    const goals = await FoodService.getGoals()
    await FoodService.setGoals({ date: "2026-11-19", goals: { ...goals, calories: 1500 } })
    const days = await FoodService.getCalories("2026-11-18", "2026-11-19")
    expect(days.map((d) => d.target)).toEqual([2200, 1500])
    const entries = await FoodService.getEntries("2026-11-19")
    expect(entries.reduce((s, e) => s + e.calories, 0)).toBe(960)
    await FoodService.setGoals({ date: "2026-11-19", goals })
  })

  it("gives a new day its targets from the goals", async () => {
    const goals = await FoodService.getGoals()
    await FoodService.setGoals({ date: "2027-01-01", goals: { ...goals, calories: null, fat: 60, waterLiters: 3 } })
    await FoodService.addWater({ date: "2027-01-01", ml: 250 })
    const macros = { protein: 1, carbs: 1, fat: 1 }
    const food = { foodId: "x", name: "x", amount: 1, unit: "g", calories: 1, ...macros }
    await FoodService.addFood({ ...food, date: "2027-01-01", meal: "lunch" })
    expect((await FoodService.getWater("2027-01-01"))?.target).toBe(3)
    expect((await FoodService.getCalories("2027-01-01", "2027-01-01"))[0].target).toBe(0)
    expect((await FoodService.getMacros("2027-01-01", "2027-01-01"))[0].fat.target).toBe(60)
    await FoodService.setGoals({ date: "2027-01-01", goals })
  })
})
