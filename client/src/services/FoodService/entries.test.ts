import { expect, test } from "bun:test"
import { FoodService } from "."

// Every mock call waits 300 ms.
const SLOW = 30_000

const date = "2026-12-28"
const totals = async () => ({
  entries: await FoodService.getEntries(date),
  calories: await FoodService.getCalories(date, date),
  macros: await FoodService.getMacros(date, date),
  micros: await FoodService.getMicronutrients(date, date),
})

test(
  "removing an entry then undoing it puts the day back as it was",
  async () => {
    const before = await totals()
    const removed = await FoodService.removeEntry(before.entries[1].id)
    expect((await totals()).calories[0].eaten).toBe(before.calories[0].eaten - removed.entry.calories)
    await FoodService.restoreEntry(removed)
    expect(await totals()).toEqual(before)
  },
  SLOW,
)

test(
  "a day with every entry removed has no record, and undo brings it back",
  async () => {
    const before = await totals()
    const removed = []
    for (const { id } of before.entries) removed.push(await FoodService.removeEntry(id))
    const empty = await totals()
    expect(empty.calories).toEqual([])
    expect(empty.macros).toEqual([])
    expect(empty.micros[0].items.every((m) => m.value === null || m.value >= 0)).toBe(true)
    for (const r of removed.reverse()) await FoodService.restoreEntry(r)
    expect(await totals()).toEqual(before)
  },
  SLOW,
)

test(
  "changing an entry's amount moves the day's totals by the difference, and back",
  async () => {
    const before = await totals()
    const { id, amount, calories, protein, carbs, fat, fiber, sodium } = before.entries[0]
    const original = { id, amount, calories, protein, carbs, fat, fiber, sodium }
    await FoodService.updateEntry({ ...original, calories: calories + 100 })
    expect((await totals()).calories[0].eaten).toBe(before.calories[0].eaten + 100)
    await FoodService.updateEntry(original)
    expect(await totals()).toEqual(before)
  },
  SLOW,
)
