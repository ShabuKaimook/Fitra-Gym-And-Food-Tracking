import { EQUIPMENT, RECORD_TYPE } from "@/constants/exercise"
import { Form, inputBase } from "@/components/Form"
import { useExerciseOptions } from "@/hooks/queries/useGym"
import type { Exercise, ExerciseOptions } from "@/services/WorkoutService/types/Workout"
import type { ReactNode } from "react"
import { useExerciseForm } from "./hooks/useExerciseForm"
import { ExercisePreview } from "./partials/ExercisePreview"
import { OptionSelect } from "./partials/OptionSelect"
import { PhotoField } from "./partials/PhotoField"
import { SecondaryMuscles } from "./partials/SecondaryMuscles"

type Props = {
  /** The form's id, for a Save button outside it (the sheet's header) and Cmd/Ctrl+S. */
  formId: string
  /** "page": a route with its own header and save bars. "sheet": inside the split builder's sheet, which has its own header and Save. */
  variant?: "page" | "sheet"
  /** Where Back and Cancel go (page variant). */
  backTo?: string
  /** The sheet's own header; gets whether it's saving. */
  header?: (saving: boolean) => ReactNode
  onSaved: (exercise: Exercise) => void
}

// White fields on the grey page; inputBase's own grey is swapped out, not overridden (CSS order would win).
const field = inputBase.replace("bg-surface-2", "bg-surface")

// New custom exercise (wireframe 1n): photo, name, muscles, equipment, and what a set records.
// Desktop adds a live preview beside it. Used by its own page and by the split builder's sheet.
export const ExerciseForm = (props: Props) => {
  const { data: options } = useExerciseOptions()
  // The form starts on the first option of each list, so it waits for them.
  if (!options) return <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">{props.header?.(false)}</div>
  return <LoadedForm {...props} options={options} />
}

const LoadedForm = ({
  formId,
  variant = "page",
  backTo,
  header,
  onSaved,
  options,
}: Props & { options: ExerciseOptions }) => {
  const { form, toggleSecondary } = useExerciseForm(options, onSaved)
  const v = form.values
  return (
    <>
      {header?.(form.isSubmitting)}
      <Form
        form={form}
        id={formId}
        variant={variant}
        layout="withSide"
        sidePosition="end"
        title="New exercise"
        crumb="Gym / Exercises /"
        backTo={backTo}
        submitLabel="Save exercise"
        side={
          <ExercisePreview
            name={v.name}
            muscle={v.muscle}
            equipment={v.equipment}
            record={v.record}
            weightUnit={v.weightUnit}
            weightUnitLabel={options.weightUnits.find((u) => u.value === v.weightUnit)?.label ?? v.weightUnit}
            photo={v.photo}
          />
        }
      >
        <div className="flex items-end gap-3">
          <PhotoField photo={v.photo} onPick={(photo) => form.setValue("photo", photo)} />
          <label className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-sm font-bold text-ink-2">Name</span>
            <input
              name="name"
              className={`${field} text-base font-bold`}
              maxLength={60}
              placeholder="Hammer strength row"
              value={v.name}
              onChange={(e) => form.setValue("name", e.target.value)}
            />
          </label>
        </div>

        <OptionSelect
          label="Primary muscle"
          value={v.muscle}
          options={options.muscles}
          onChange={(x) => form.setValue("muscle", x)}
        />
        <SecondaryMuscles options={options.secondaryMuscles} value={v.secondary} onToggle={toggleSecondary} />
        <OptionSelect
          label="Equipment"
          value={v.equipment}
          options={options.equipment}
          onChange={(x) => form.setValue("equipment", x)}
        />
        <OptionSelect
          label="What you record"
          value={v.record}
          options={options.recordTypes}
          onChange={(x) => form.setValue("record", x)}
        />
        {v.record === RECORD_TYPE.weightReps && (
          <OptionSelect
            label={v.equipment === EQUIPMENT.bodyweight ? "Added weight unit" : "Weight unit"}
            value={v.weightUnit}
            options={options.weightUnits}
            onChange={(x) => form.setValue("weightUnit", x)}
            hint={
              v.equipment === EQUIPMENT.bodyweight
                ? "Your own weight is the load. This unit is only for extra weight you add, like a plate or vest."
                : "Choose kg or lb for free weights. Machines without numbers log a pin level."
            }
          />
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-ink-2">How to do it, optional</span>
          <textarea
            name="howTo"
            className={`${field} min-h-24 resize-y py-2.5 text-base leading-6`}
            maxLength={500}
            placeholder="Chest on the pad, pull the handles to your ribs, pause one second."
            value={v.howTo}
            onChange={(e) => form.setValue("howTo", e.target.value)}
          />
        </label>
      </Form>
    </>
  )
}
