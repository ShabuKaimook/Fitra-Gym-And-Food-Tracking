import { Card } from "@/components/Card"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { UNIT_SHORT } from "@/pages/gym/session/utils/sessionHelper"
import type { LoggedExercise } from "@/services/WorkoutService/types/Workout"
import { setsVolume, setVolume } from "@/utils/volume"
import { cn } from "cn"
import { exerciseRemark, fullNumber, hasRir, isRepsOnly, noSetsLabel, totalReps } from "../utils/historyHelper"
import type { HistoryView } from "../utils/savedView"
import { SetRing } from "./SetRing"

const name = "m-0 min-w-0 flex-1 truncate text-base font-extrabold tracking-tight"
const small = "text-xs font-semibold text-ink-2"

// Below lg: a card per exercise, its volume at the right and its sets as a small table or as rings.
export const ExerciseCards = ({ exercises, view }: { exercises: LoggedExercise[]; view: HistoryView }) => (
  <div className="flex flex-col gap-3">
    {exercises.map((ex, i) => (
      <ExerciseCard key={ex.exerciseId + i} ex={ex} view={view} />
    ))}
  </div>
)

const ExerciseCard = ({ ex, view }: { ex: LoggedExercise; view: HistoryView }) => {
  const none = noSetsLabel(ex)
  const note = ex.note && <p className="m-0 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-2">Note: {ex.note}</p>
  if (none) {
    return (
      <Card as="section" aria-label={ex.name} className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <h3 className={`${name} text-ink-2`}>{ex.name}</h3>
          <span className={small}>{none}</span>
        </div>
        {note}
      </Card>
    )
  }
  const repsOnly = isRepsOnly(ex)
  const remark = exerciseRemark(ex)
  return (
    <Card as="section" aria-label={ex.name} className="flex flex-col gap-3 tabular-nums">
      <div className="flex items-center gap-3">
        <ExerciseThumb />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className={name}>{ex.name}</h3>
          <span className={small}>
            {ex.sets.length} {ex.sets.length === 1 ? "set" : "sets"}
            {remark && `, ${remark.toLowerCase()}`}
          </span>
        </div>
        <div className="flex flex-none flex-col items-end">
          <span className="font-extrabold tracking-tight">
            {repsOnly ? `${totalReps(ex)} reps` : fullNumber(setsVolume(ex.sets))}
          </span>
          <span className={small}>{repsOnly ? "no weight" : "volume"}</span>
        </div>
      </div>
      {view === "table" ? (
        <SetTable ex={ex} />
      ) : (
        <ol className="m-0 grid list-none grid-cols-3 gap-x-2 gap-y-4 p-0 sm:grid-cols-5">
          {ex.sets.map((set, i) => (
            <SetRing key={i} n={i + 1} set={set} rir={hasRir(ex)} />
          ))}
        </ol>
      )}
      {note}
    </Card>
  )
}

const cell = "border-t border-line-soft py-1.75 text-right font-bold"
const none = <span className="text-ink-2">–</span>

const SetTable = ({ ex }: { ex: LoggedExercise }) => (
  <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
    <thead>
      <tr className="text-xs text-ink-2 *:pb-1.5 *:text-right *:font-semibold">
        <th scope="col" className="w-[14%] text-left!">
          Set
        </th>
        <th scope="col" className="w-[26%]">
          Weight
        </th>
        <th scope="col" className="w-[17%]">
          Reps
        </th>
        <th scope="col" className="w-[17%]">
          RIR
        </th>
        <th scope="col">Volume</th>
      </tr>
    </thead>
    <tbody>
      {ex.sets.map((set, i) => {
        const volume = setVolume(set)
        return (
          <tr key={i}>
            <th scope="row" className={cn(cell, "text-left text-ink-2")}>
              {i + 1}
            </th>
            <td className={cell}>
              {set.weight === null ? none : `${fullNumber(set.weight)} ${ex.unit ? UNIT_SHORT[ex.unit] : ""}`}
            </td>
            <td className={cell}>{set.reps}</td>
            <td className={cell}>{set.rir ?? none}</td>
            <td className={cell}>{volume === null ? none : fullNumber(volume)}</td>
          </tr>
        )
      })}
    </tbody>
  </table>
)
