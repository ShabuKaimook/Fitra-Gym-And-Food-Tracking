import { foodEditPath, ROUTE_PATHS } from "@/constants/routePaths"
import { useCreateFood, useUpdateFood } from "@/hooks/queries/useFoods"
import { useForm } from "@/hooks/useForm"
import { nutrientsFor } from "@/pages/food/log/food"
import { useFoodLog } from "@/pages/food/log/hooks/useFoodLog"
import type { Food } from "@/services/FoodService/types/Food"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { FOOD_FORM_MODE } from "../const/FoodFormMode"
import type { MicroValues } from "../partials/MicronutrientsBox"
import { foodInitial, foodSchema, text, type FoodFormValues, type FoodPayload } from "../schema"
import type { FoodFormProps } from "../types"

export type MacroKey = "calories" | "protein" | "carbs" | "fat"
type Change = { target: { value: string } }

// Blank stays null (no data), never 0.
const optionalNumber = (v: string) => (v === "" ? null : Number(v))

// The typed values as a payload without validating, to scale from while the form is still being filled in.
const lenient = (v: FoodFormValues) => ({
  name: v.name.trim(),
  unit: v.unit,
  per: Number(v.per),
  image: v.image,
  nutrients: {
    calories: Number(v.calories),
    protein: optionalNumber(v.protein),
    carbs: optionalNumber(v.carbs),
    fat: optionalNumber(v.fat),
    ...Object.fromEntries(Object.entries(v.micros).map(([key, m]) => [key, optionalNumber(m)])),
  },
})

// State and saving for the food form (values and validation come from useForm + foodSchema). mode create:
// Save creates the food, then opens it filled in. Existing food: "Nutrition per" is the amount eaten and
// scales every nutrient by the food's ratio; "Add to <meal>" saves any edits to the food, then logs that
// amount. ?meal comes from the food log.
export const useFoodForm = (props: FoodFormProps) => {
  const food = props.mode === FOOD_FORM_MODE.edit ? props.food : undefined
  // Where name, amount, unit and image start: the food itself, or a new food's initData.
  const init = props.mode === FOOD_FORM_MODE.edit ? props.food : props.initData
  const navigate = useNavigate()
  const { meal, setMeal, mealLabel, add } = useFoodLog()
  const createFood = useCreateFood()
  const updateFood = useUpdateFood()

  // Existing food: the nutrients "Nutrition per" scales from. Typed nutrients replace it (nutrientsTyped)
  // on the next scale or save, so scaling always starts from exact values, never from already-rounded ones.
  const [basis, setBasis] = useState(food)
  const [nutrientsTyped, setNutrientsTyped] = useState(false)

  const logUrl = `${ROUTE_PATHS.FOOD_LOG}?${new URLSearchParams({ meal })}`
  const notSaved = () => toast.error("Food not saved, try again")
  // What the nutrients are in proportion to: the typed values if any, else the basis.
  const ratioFood = (typed: ReturnType<typeof lenient>) => (nutrientsTyped ? { ...food!, ...typed } : basis!)

  // Runs only after the schema passes. Awaited, so the form shows "Saving" until the request is done.
  const onSubmit = async (p: FoodPayload) => {
    if (!food) {
      try {
        const saved = await createFood.mutateAsync({ brand: null, serving: null, ...p })
        toast.success(`Saved ${saved.name}`)
        // Opens it filled in to pick the amount; replace so Back doesn't return to this blank form.
        navigate(`${foodEditPath(saved.id)}?${new URLSearchParams({ meal })}`, { replace: true })
      } catch {
        notSaved()
      }
      return
    }
    const saved: Food = { ...ratioFood(p), name: p.name, unit: p.unit, image: p.image }
    const log = () => add(saved, p.per, p.unit, () => navigate(logUrl, { replace: true }))
    // Only write the food when the form changed it; a new amount alone is just what was eaten.
    if (JSON.stringify(saved) !== JSON.stringify(food)) {
      try {
        await updateFood.mutateAsync(saved)
      } catch {
        notSaved()
        return
      }
    }
    await log()
  }

  const form = useForm({ initial: foodInitial(init, food), schema: foodSchema, onSubmit })

  const setPer = (e: Change) => {
    const raw = e.target.value
    const per = Number(raw)
    if (!food || !(per > 0)) return form.setValue("per", raw)
    const src = ratioFood(lenient(form.values))
    const n = nutrientsFor(src, per)
    setBasis(src)
    setNutrientsTyped(false)
    form.setValues((v) => ({
      ...v,
      per: raw,
      calories: text(n.calories),
      protein: text(n.protein),
      carbs: text(n.carbs),
      fat: text(n.fat),
      micros: Object.fromEntries(Object.keys(v.micros).map((k) => [k, text(n[k as keyof typeof n])])),
    }))
  }

  return {
    form,
    meal,
    logUrl,
    submitLabel: food ? `Add to ${mealLabel}` : "Save",
    setName: (e: Change) => form.setValue("name", e.target.value),
    setPer,
    setUnit: (unit: Food["unit"]) => form.setValue("unit", unit),
    setMacro: (key: MacroKey) => (e: Change) => {
      form.setValue(key, e.target.value)
      setNutrientsTyped(true)
    },
    changeMicros: (micros: MicroValues) => {
      form.setValue("micros", micros)
      setNutrientsTyped(true)
    },
    setImage: (image: string) => form.setValue("image", image),
    setMeal,
  }
}
