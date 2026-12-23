import type { LoggedExercise } from "@/services/WorkoutService/types/Workout"
import { hasRir, noSetsLabel } from "../utils/historyHelper"
import { ExerciseInfo } from "./ExerciseInfo"
import { SetRing } from "./SetRing"

// Sets view from lg: a line per exercise, its sets as rings beside it. More than fit go on to the next line.
export const WorkoutSets = ({ exercises }: { exercises: LoggedExercise[] }) => (
  <div className="divide-y divide-line">
    {exercises.map((ex, i) => {
      const empty = noSetsLabel(ex)
      return (
        <section key={ex.exerciseId + i} aria-label={ex.name} className="flex gap-4 py-4">
          <div className={empty ? "min-w-0 flex-1" : "w-54 flex-none"}>
            <ExerciseInfo ex={ex} />
          </div>
          {empty ? (
            <span className="text-sm leading-5.5 font-semibold text-ink-2">{empty}</span>
          ) : (
            <ol className="m-0 grid flex-1 list-none grid-cols-[repeat(auto-fill,minmax(8.25rem,1fr))] gap-x-2 gap-y-3 p-0">
              {ex.sets.map((set, j) => (
                <SetRing key={j} n={j + 1} set={set} rir={hasRir(ex)} row />
              ))}
            </ol>
          )}
        </section>
      )
    })}
  </div>
)
