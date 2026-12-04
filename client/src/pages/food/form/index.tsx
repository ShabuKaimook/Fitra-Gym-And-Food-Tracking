import { FormPage } from "@/components/Form"
import { MealPicker } from "@/components/MealPicker"
import { ILLUSTRATIONS } from "@/constants/illustrations"
import { PhotoCover } from "@/components/PhotoCover"
import { useFoodForm } from "./hooks/useFoodForm"
import type { FoodFormProps } from "./types"
import { FoodDetails } from "./partials/FoodDetails"
import { NutritionFields } from "./partials/NutritionFields"

// The food card form (1j's third screen). mode "create": blank, from initData. mode "edit": filled in to log and edit `food`.
// Layout only; the state and saving live in useFoodForm.
export const FoodForm = (props: FoodFormProps) => {
  const f = useFoodForm(props)

  return (
    <FormPage
      title={props.mode === "edit" ? "Edit food" : "New food"}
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
