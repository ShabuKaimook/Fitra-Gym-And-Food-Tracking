import { MICROS } from "@/constants/nutrients"
import { fmt } from "@/pages/food/log/food"
import type { Food, UnitId } from "@/services/FoodService/types/Food"
import { num, optionalNum } from "@/utils/formSchema"
import { z } from "zod"
import type { FoodInitData } from "./types"

const macro = optionalNum(z.number("Enter a number").min(0, "Can't be negative").max(1000, "At most 1000"))
const micro = optionalNum(z.number("Enter a number").min(0, "Can't be negative").max(10000, "At most 10000"))

// Everything the browser used to check (required, min, max, no blank name) now lives here, since the form
// is noValidate. The payload comes out shaped like a Food (without id): numbers, blanks as null.
export const foodSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100, "At most 100 characters"),
    per: num(z.number("Enter a number").min(0.1, "At least 0.1").max(10000, "At most 10000")),
    unit: z.custom<UnitId>(),
    image: z.string().optional(),
    calories: num(z.number("Enter a number").min(0, "Can't be negative").max(10000, "At most 10000")),
    protein: macro,
    carbs: macro,
    fat: macro,
    // Typed text per added micro; a key being present means its row is shown.
    micros: z.record(z.string(), micro),
  })
  .transform(({ name, unit, per, image, calories, protein, carbs, fat, micros }) => ({
    name,
    unit,
    per,
    image,
    // Built whole, so a micro removed in the form is removed from the food too.
    nutrients: { calories, protein, carbs, fat, ...micros },
  }))

export type FoodFormValues = z.input<typeof foodSchema>
export type FoodPayload = z.output<typeof foodSchema>

// null (no data) shows as blank, the same way it was typed. fmt trims float noise from scaling.
export const text = (v: number | null | undefined) => (v == null ? "" : fmt(v))

/** The form's starting text: the food itself, or a blank food from initData. */
export const foodInitial = (init: Food | FoodInitData, food?: Food): FoodFormValues => ({
  name: init.name,
  per: String(init.per),
  unit: init.unit,
  image: init.image,
  calories: text(food?.nutrients.calories),
  protein: text(food?.nutrients.protein),
  carbs: text(food?.nutrients.carbs),
  fat: text(food?.nutrients.fat),
  micros: Object.fromEntries(
    MICROS.filter(({ key }) => food?.nutrients[key] !== undefined).map(({ key }) => [key, text(food?.nutrients[key])]),
  ),
})
