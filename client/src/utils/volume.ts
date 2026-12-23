import type { LoggedExercise, SetRecord } from "@/services/WorkoutService/types/Workout"

// Training volume: weight × reps. It has no unit of its own.
// shortcut: weights are added as logged, so a workout mixing kg, lb and machine levels gets a mixed total.
// Convert lb to kg here if that ever matters.

/** null = the set records no weight, so it has no volume. */
export const setVolume = ({ weight, reps }: SetRecord) => (weight === null ? null : weight * reps)

export const setsVolume = (sets: SetRecord[]) => sets.reduce((sum, s) => sum + (setVolume(s) ?? 0), 0)

/** A whole workout's volume. */
export const exercisesVolume = (exercises: Pick<LoggedExercise, "sets">[]) =>
  exercises.reduce((sum, ex) => sum + setsVolume(ex.sets), 0)
