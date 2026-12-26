import { MICROS } from "@/constants/nutrients"
import type { Goals, Micronutrient, MicroKey } from "@/services/FoodService/types/Food"

/** How many micros the summary card shows before "See more". */
export const MICROS_ON_CARD = 4

/** A day's own target (0 = none) when it has a record, else the current goal. null = no goal. */
export const targetFor = (dayTarget: number | undefined, goal: number | null) => (dayTarget ?? goal) || null

/** The micros that have a goal, in MICROS order, with what was eaten that day (0 when there is no data). A day with its
 * own target keeps it, as calories and macros do. */
export const trackedMicros = (goals: Goals, day: Micronutrient[]) =>
  MICROS.flatMap((m) => {
    const goal = goals.micros[m.key]
    if (!goal) return []
    const item = day.find((d) => d.name === m.label)
    return [{ ...m, target: item?.target || goal, value: item?.value ?? 0 }]
  })

export type TrackedMicro = ReturnType<typeof trackedMicros>[number]

/** The goals form's text: blank macro or calories = not tracked. */
export type GoalsDraft = {
  calories: string
  protein: string
  carbs: string
  fat: string
  micros: Partial<Record<MicroKey, string>>
}

const text = (n: number | null) => (n === null ? "" : String(n))

export const toDraft = (g: Goals): GoalsDraft => ({
  calories: text(g.calories),
  protein: text(g.protein),
  carbs: text(g.carbs),
  fat: text(g.fat),
  micros: Object.fromEntries(Object.entries(g.micros).map(([k, v]) => [k, String(v)])),
})

// Blank or 0 = no goal.
const number = (v: string) => Number(v) || null

export const fromDraft = (d: GoalsDraft, before: Goals): Goals => ({
  ...before,
  calories: number(d.calories),
  protein: number(d.protein),
  carbs: number(d.carbs),
  fat: number(d.fat),
  micros: Object.fromEntries(Object.entries(d.micros).flatMap(([k, v]) => (number(v) ? [[k, Number(v)]] : []))),
})
