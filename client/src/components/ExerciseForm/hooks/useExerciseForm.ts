import { useCreateExercise } from "@/hooks/queries/useGym"
import { useForm } from "@/hooks/useForm"
import type { Exercise, ExerciseOptions, SecondaryMuscle } from "@/services/WorkoutService/types/Workout"
import { toast } from "react-toastify"
import { exerciseSchema, type ExerciseFormValues } from "../schema"

// State and saving for the new exercise form (1n); values and validation come from useForm + exerciseSchema.
// onSaved gets the saved exercise (the page goes back, the split builder adds it to the day). Starts on the
// first of each list of options.
export const useExerciseForm = (options: ExerciseOptions, onSaved: (exercise: Exercise) => void) => {
  const createExercise = useCreateExercise()
  const initial: ExerciseFormValues = {
    name: "",
    muscle: options.muscles[0],
    secondary: [],
    equipment: options.equipment[0],
    record: options.recordTypes[0].value,
    weightUnit: options.weightUnits[0].value,
    howTo: "",
    photo: undefined,
  }

  // Awaited, so the Save button stays busy until the request is done.
  const form = useForm({
    initial,
    schema: exerciseSchema,
    onSubmit: async (payload) => {
      try {
        const exercise = await createExercise.mutateAsync(payload)
        toast.success(`Saved ${exercise.name}`)
        onSaved(exercise)
      } catch {
        toast.error("Exercise not saved, try again")
      }
    },
  })

  const toggleSecondary = (m: SecondaryMuscle) =>
    form.setValue(
      "secondary",
      form.values.secondary.includes(m) ? form.values.secondary.filter((x) => x !== m) : [...form.values.secondary, m],
    )

  return { form, toggleSecondary }
}
