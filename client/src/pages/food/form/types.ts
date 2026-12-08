import type { FOOD_FORM_MODE } from "./const/FoodFormMode"
import type { Food } from "@/services/FoodService/types/Food"

/** What a new food starts with: the name typed in the food log's search, a default amount and unit. */
export type FoodInitData = Pick<Food, "name" | "per" | "unit"> & { image?: Food["image"] }

export type FoodFormProps =
  /** Blank food (nutrients empty) starting from initData; Save creates it. */
  | { mode: typeof FOOD_FORM_MODE.create; initData: FoodInitData }
  /** An existing food, filled in; the button logs it to a meal, saving edits first. */
  | { mode: typeof FOOD_FORM_MODE.edit; food: Food }
