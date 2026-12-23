import type { LoggedExercise } from "@/services/WorkoutService/types/Workout"
import { setsVolume } from "@/utils/volume"
import { exerciseRemark, fullNumber, isRepsOnly, noSetsLabel, totalReps } from "../utils/historyHelper"

// The left column from lg, in both views: an exercise's name, volume, and anything special about it that day.
export const ExerciseInfo = ({ ex }: { ex: LoggedExercise }) => {
  const none = noSetsLabel(ex) !== null
  const remark = none ? "" : exerciseRemark(ex)
  return (
    <span className="flex min-w-0 flex-col text-xs font-semibold text-ink-2">
      <span className={`text-base leading-5.5 font-extrabold tracking-tight ${none ? "" : "text-ink"}`}>{ex.name}</span>
      {!none &&
        (isRepsOnly(ex) ? (
          <span className="text-sm">{totalReps(ex)} reps, no weight</span>
        ) : (
          <span className="text-sm">
            <span className="font-extrabold text-ink">{fullNumber(setsVolume(ex.sets))}</span> volume
          </span>
        ))}
      {remark && <span>{remark}</span>}
      {ex.note && <span className="mt-0.5 wrap-break-word">Note: {ex.note}</span>}
    </span>
  )
}
