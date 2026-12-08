import { FormPage } from "@/components/Form"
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

  return (
    <FormPage
      title={props.mode === FOOD_FORM_MODE.edit ? "Edit food" : "New food"}
      backTo={f.logUrl}
      submitLabel={f.submitLabel}
      onSubmit={f.save}
      pending={f.pending}
      headerCenter={<MealPicker value={f.meal} onChange={f.setMeal} className="bg-surface/70 backdrop-blur-sm" />}
      cover={<PhotoCover image={f.image} fallback={ILLUSTRATIONS.NEW_FOOD} onPick={f.setImage} />}
      side={
        <FoodDetails
          name={f.form.name}
          per={f.form.per}
          unit={f.form.unit}
          onName={f.setName}
          onPer={f.setPer}
          onUnit={f.setUnit}
        />
      }
    >
      <NutritionFields values={f.form} micros={f.micros} onMacro={f.setMacro} onMicros={f.changeMicros} />
    </FormPage>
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
