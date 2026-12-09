import { Form } from "@/components/Form"
import { MealPicker } from "@/components/MealPicker"
import { NotFound } from "@/components/NotFound"
import { PhotoCover } from "@/components/PhotoCover"
import { Skeleton } from "@/components/Skeleton"
import { ILLUSTRATIONS } from "@/constants/illustrations"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useFood } from "@/hooks/queries/useFoods"
import { useParams, useSearchParams } from "react-router-dom"
import { FOOD_FORM_MODE } from "./const/FoodFormMode"
import { useFoodForm } from "./hooks/useFoodForm"
import { FoodDetails } from "./partials/FoodDetails"
import { NutritionFields } from "./partials/NutritionFields"
import type { FoodFormProps } from "./types"

// The food card form (1j's third screen). Layout only; the state and saving live in useFoodForm.
const FoodForm = (props: FoodFormProps) => {
  const f = useFoodForm(props)
  const v = f.form.values
  const edit = props.mode === FOOD_FORM_MODE.edit

  return (
    <Form
      form={f.form}
      id="food-form"
      layout="withSide"
      title={edit ? "Edit food" : "New food"}
      backTo={f.logUrl}
      submitLabel={f.submitLabel}
      headerCenter={<MealPicker value={f.meal} onChange={f.setMeal} />}
      side={
        <>
          {/* The cover now sits in the side card, under the header; the old full-bleed band had the header on it. */}
          <div className="relative h-48 overflow-hidden rounded-3xl bg-linear-to-b from-primary-100 to-primary-50">
            <PhotoCover image={v.image} fallback={ILLUSTRATIONS.NEW_FOOD} onPick={f.setImage} />
          </div>
          <FoodDetails name={v.name} per={v.per} unit={v.unit} onName={f.setName} onPer={f.setPer} onUnit={f.setUnit} />
        </>
      }
    >
      <NutritionFields values={v} micros={v.micros} onMacro={f.setMacro} onMicros={f.changeMicros} />
    </Form>
  )
}

// One page for both routes, the URL says which: /food/create is a blank form (?name from the food log's
// search starts the name); /food/edit/:id is that food filled in. ?meal is kept for the way back to the log.
const FoodFormPage = () => {
  const { id } = useParams()
  const [params] = useSearchParams()
  const mode = id ? FOOD_FORM_MODE.edit : FOOD_FORM_MODE.create
  const food = useFood(id ?? null)

  if (mode === FOOD_FORM_MODE.create) {
    return <FoodForm mode={mode} initData={{ name: params.get("name") ?? "", per: 100, unit: "g" }} />
  }
  // key: the form copies the food into its state once, so a different food needs a fresh form.
  if (food.data) return <FoodForm key={food.data.id} mode={mode} food={food.data} />
  if (food.isPending && food.fetchStatus !== "idle") return <Skeleton className="h-112 rounded-4xl" />
  return (
    <NotFound
      title="Food not found"
      description="It may have been deleted, or the link is wrong."
      backTo={`${ROUTE_PATHS.FOOD_LOG}?${new URLSearchParams({ meal: params.get("meal") ?? "" })}`}
      backLabel="Back to food log"
    />
  )
}

export default FoodFormPage
