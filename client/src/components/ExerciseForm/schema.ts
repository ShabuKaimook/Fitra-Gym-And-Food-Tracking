import { RECORD_TYPE } from "@/constants/exercise"
import type {
  Equipment,
  Muscle,
  RecordType,
  SecondaryMuscle,
  WeightUnit,
} from "@/services/WorkoutService/types/Workout"
import { z } from "zod"

// What the browser used to check (required name, no blank name, max lengths) lives here, since the form is noValidate.
export const exerciseSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(60, "At most 60 characters"),
    muscle: z.custom<Muscle>(),
    secondary: z.array(z.custom<SecondaryMuscle>()),
    equipment: z.custom<Equipment>(),
    record: z.custom<RecordType>(),
    weightUnit: z.custom<WeightUnit>(),
    howTo: z.string().trim().max(500, "At most 500 characters"),
    photo: z.string().optional(),
  })
  .transform((v) => ({
    ...v,
    // A unit only means something when sets record weight.
    weightUnit: v.record === RECORD_TYPE.weightReps ? v.weightUnit : null,
  }))

export type ExerciseFormValues = z.input<typeof exerciseSchema>
