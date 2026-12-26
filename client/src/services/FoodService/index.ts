import type { RequestOptions } from "@/types/api/RequestOptions"
import type { DateKey } from "@/utils/date"
import { MICROS } from "@/constants/nutrients"
import { inRange, mockRequest, onDate } from "@/utils/mockRequest"
import {
  CALORIES,
  FOOD_ENTRIES,
  FOODS,
  GOALS,
  MACROS,
  MEALS,
  MICRONUTRIENTS,
  UNITS,
  WATER,
  newEntryId,
} from "../mockData"
import type {
  DailyCalories,
  DailyMacros,
  DailyMicronutrients,
  DailyWater,
  EntryChanges,
  Food,
  FoodEntry,
  Goals,
  MealOption,
  NewFoodEntry,
  RemovedEntry,
  Unit,
} from "./types/Food"

export type PageParams = { offset: number; limit: number }
/** One page of foods; nextOffset is null on the last page (the API will send its own cursor). */
export type FoodsPage = { foods: Food[]; nextOffset: number | null }

const matching = (foods: Food[], query: string) => {
  const q = query.trim().toLowerCase()
  return foods.filter((f) => `${f.name} ${f.brand ?? ""}`.toLowerCase().includes(q))
}
const pageOf = (foods: Food[], offset: number, limit: number): FoodsPage => ({
  foods: foods.slice(offset, offset + limit),
  nextOffset: offset + limit < foods.length ? offset + limit : null,
})

// Day totals keep one decimal, so adding and removing doesn't leave float noise (0.1 + 0.2).
const round1 = (n: number) => Math.round(n * 10) / 10

const addToTotals = (entry: FoodEntry) => {
  let cal = onDate(CALORIES, entry.date)
  if (!cal) {
    cal = { date: entry.date, eaten: 0, target: GOALS.calories ?? 0 }
    CALORIES.push(cal)
  }
  cal.eaten += entry.calories
  let mac = onDate(MACROS, entry.date)
  if (!mac) {
    const zero = (key: "protein" | "carbs" | "fat") => ({ grams: 0, target: GOALS[key] ?? 0 })
    mac = { date: entry.date, protein: zero("protein"), carbs: zero("carbs"), fat: zero("fat") }
    MACROS.push(mac)
  }
  mac.protein.grams = round1(mac.protein.grams + (entry.protein ?? 0))
  mac.carbs.grams = round1(mac.carbs.grams + (entry.carbs ?? 0))
  mac.fat.grams = round1(mac.fat.grams + (entry.fat ?? 0))
  let micro = onDate(MICRONUTRIENTS, entry.date)
  if (!micro) {
    const items = (MICRONUTRIENTS.at(-1)?.items ?? []).map((m) => {
      const key = MICROS.find((x) => x.label === m.name)?.key
      return { ...m, value: null, target: (key && GOALS.micros[key]) ?? m.target }
    })
    micro = { date: entry.date, items }
    MICRONUTRIENTS.push(micro)
  }
  for (const { key, label } of MICROS) {
    const value = entry[key]
    const item = micro.items.find((m) => m.name === label)
    if (item && value != null) item.value = round1((item.value ?? 0) + value)
  }
}

const takeFromTotals = (entry: FoodEntry) => {
  const less = (from: number, n: number) => Math.max(0, round1(from - n))
  const cal = onDate(CALORIES, entry.date)
  if (cal) cal.eaten = less(cal.eaten, entry.calories)
  const mac = onDate(MACROS, entry.date)
  if (mac)
    for (const key of ["protein", "carbs", "fat"] as const) mac[key].grams = less(mac[key].grams, entry[key] ?? 0)
  const micro = onDate(MICRONUTRIENTS, entry.date)
  for (const { key, label } of MICROS) {
    const value = entry[key]
    const item = micro?.items.find((m) => m.name === label)
    if (item?.value != null && value != null) item.value = less(item.value, value)
  }
}

// Range calls return one record per day that has data (from and to inclusive).
export const FoodService = {
  /** Meal groups in day order. */
  getMeals: async (options?: RequestOptions): Promise<MealOption[]> => mockRequest(MEALS, options),

  /** Base units (g, ml) first, then portions. */
  getUnits: async (options?: RequestOptions): Promise<Unit[]> => mockRequest(UNITS, options),

  getCalories: async (from: DateKey, to: DateKey, options?: RequestOptions): Promise<DailyCalories[]> =>
    mockRequest(inRange(CALORIES, from, to), options),

  getMacros: async (from: DateKey, to: DateKey, options?: RequestOptions): Promise<DailyMacros[]> =>
    mockRequest(inRange(MACROS, from, to), options),

  getMicronutrients: async (from: DateKey, to: DateKey, options?: RequestOptions): Promise<DailyMicronutrients[]> =>
    mockRequest(inRange(MICRONUTRIENTS, from, to), options),

  getWater: async (date: DateKey, options?: RequestOptions): Promise<DailyWater | null> =>
    mockRequest(onDate(WATER, date), options),

  /** What was logged on `date`, in the order it was added. */
  getEntries: async (date: DateKey, options?: RequestOptions): Promise<FoodEntry[]> =>
    mockRequest(
      FOOD_ENTRIES.filter((e) => e.date === date),
      options,
    ),

  getGoals: async (options?: RequestOptions): Promise<Goals> => mockRequest(GOALS, options),

  /** Saves the goals. `date` (today) and any later day already recorded take them too; earlier days keep theirs. */
  setGoals: async ({ date, goals }: { date: DateKey; goals: Goals }): Promise<Goals> => {
    // shortcut: edits the in-memory mock (lost on reload); the API will own this.
    Object.assign(GOALS, structuredClone(goals))
    const current = <T extends { date: DateKey }>(rows: T[]) => rows.filter((r) => r.date >= date)
    // Day records hold a number: 0 = no goal.
    for (const day of current(CALORIES)) day.target = goals.calories ?? 0
    for (const day of current(MACROS))
      for (const key of ["protein", "carbs", "fat"] as const) day[key].target = goals[key] ?? 0
    for (const day of current(WATER)) day.target = goals.waterLiters
    for (const day of current(MICRONUTRIENTS))
      for (const { key, label } of MICROS) {
        const item = day.items.find((m) => m.name === label)
        if (item) item.target = goals.micros[key] ?? item.target
      }
    return mockRequest(GOALS)
  },

  addWater: async ({ date, ml }: { date: DateKey; ml: number }): Promise<DailyWater> => {
    // shortcut: edits the in-memory mock (lost on reload); the API will own this.
    let day = onDate(WATER, date)
    if (!day) {
      day = { date, liters: 0, target: GOALS.waterLiters }
      WATER.push(day)
    }
    day.liters = Math.round((day.liters + ml / 1000) * 100) / 100
    return mockRequest(day)
  },

  /** Replaces the day's water total. */
  setWater: async ({ date, liters }: { date: DateKey; liters: number }): Promise<DailyWater> => {
    // shortcut: edits the in-memory mock (lost on reload); the API will own this.
    let day = onDate(WATER, date)
    if (!day) {
      day = { date, liters: 0, target: GOALS.waterLiters }
      WATER.push(day)
    }
    day.liters = liters
    return mockRequest(day)
  },

  /** Takes one logged food back out of its day. */
  removeEntry: async (id: string): Promise<RemovedEntry> => {
    // shortcut: edits the in-memory mock (lost on reload) and its daily totals; the API will own this.
    const index = FOOD_ENTRIES.findIndex((e) => e.id === id)
    if (index === -1) throw new Error(`Entry ${id} not found`)
    const [entry] = FOOD_ENTRIES.splice(index, 1)
    takeFromTotals(entry)
    if (FOOD_ENTRIES.some((e) => e.date === entry.date)) return mockRequest({ entry, index })
    const [calories] = CALORIES.splice(CALORIES.indexOf(onDate(CALORIES, entry.date)!), 1)
    const [macros] = MACROS.splice(MACROS.indexOf(onDate(MACROS, entry.date)!), 1)
    return mockRequest({ entry, index, cleared: { calories, macros } })
  },

  /** Undoes removeEntry. */
  restoreEntry: async ({ entry, index, cleared }: RemovedEntry): Promise<FoodEntry> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    FOOD_ENTRIES.splice(index, 0, entry)
    // Its targets come back with it, unless something was logged on the day meanwhile.
    if (cleared && !onDate(CALORIES, entry.date)) CALORIES.push(structuredClone(cleared.calories))
    if (cleared && !onDate(MACROS, entry.date)) MACROS.push(structuredClone(cleared.macros))
    addToTotals(entry)
    return mockRequest(entry)
  },

  /** Changes how much of a logged food was eaten; the day's totals follow. */
  updateEntry: async ({ id, ...changes }: EntryChanges): Promise<FoodEntry> => {
    // shortcut: edits the in-memory mock (lost on reload) and its daily totals; the API will own this.
    const index = FOOD_ENTRIES.findIndex((e) => e.id === id)
    if (index === -1) throw new Error(`Entry ${id} not found`)
    takeFromTotals(FOOD_ENTRIES[index])
    const entry = { ...FOOD_ENTRIES[index], ...changes }
    FOOD_ENTRIES[index] = entry
    addToTotals(entry)
    return mockRequest(entry)
  },

  addFood: async (food: NewFoodEntry): Promise<FoodEntry> => {
    // shortcut: edits the in-memory mock (lost on reload) and its daily totals; the API will own this.
    const entry = { ...food, id: newEntryId() }
    FOOD_ENTRIES.push(entry)
    addToTotals(entry)
    return mockRequest(entry)
  },

  /** Foods whose name or brand contains `query` (any case); every food when it's blank. */
  searchFoods: async (query: string, { offset, limit }: PageParams, options?: RequestOptions): Promise<FoodsPage> =>
    mockRequest(pageOf(matching(FOODS, query), offset, limit), options),

  /** Foods logged before, most recent first, each once. */
  getRecentFoods: async (
    query: string,
    { offset, limit }: PageParams,
    options?: RequestOptions,
  ): Promise<FoodsPage> => {
    const ids = [...new Set(FOOD_ENTRIES.map((e) => e.foodId).reverse())]
    const recent = ids.flatMap((id) => FOODS.find((f) => f.id === id) ?? [])
    return mockRequest(pageOf(matching(recent, query), offset, limit), options)
  },

  getFood: async (id: string, options?: RequestOptions): Promise<Food | null> =>
    mockRequest(FOODS.find((f) => f.id === id) ?? null, options),

  createFood: async (food: Omit<Food, "id">): Promise<Food> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const created = { ...food, id: crypto.randomUUID() }
    FOODS.push(created)
    return mockRequest(created)
  },

  /** Replaces the whole food; logged entries keep the nutrients they were logged with. */
  updateFood: async (food: Food): Promise<Food> => {
    // shortcut: in-memory mock (lost on reload); the API will own this.
    const i = FOODS.findIndex((f) => f.id === food.id)
    if (i === -1) throw new Error(`Food ${food.id} not found`)
    FOODS[i] = food
    return mockRequest(food)
  },
}
