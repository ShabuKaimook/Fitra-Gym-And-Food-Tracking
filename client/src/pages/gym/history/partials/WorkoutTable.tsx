import { UNIT_SHORT } from "@/pages/gym/session/utils/sessionHelper"
import type { LoggedExercise } from "@/services/WorkoutService/types/Workout"
import { setVolume } from "@/utils/volume"
import { fullNumber, noSetsLabel } from "../utils/historyHelper"
import { ExerciseInfo } from "./ExerciseInfo"

const none = <span className="text-ink-2">–</span>

// Table view from lg: one table for the whole workout, a row per set. The exercise's name spans its sets.
export const WorkoutTable = ({ exercises }: { exercises: LoggedExercise[] }) => (
  <table className="w-full table-fixed border-separate border-spacing-0 text-sm tabular-nums">
    <thead>
      <tr className="text-xs text-ink-2 *:pt-4 *:pb-2 *:text-right *:font-semibold">
        <th scope="col" className="w-[36%] text-left!">
          Exercise
        </th>
        <th scope="col" className="w-[9%]">
          Set
        </th>
        <th scope="col" className="w-[16%]">
          Weight
        </th>
        <th scope="col" className="w-[12%]">
          Reps
        </th>
        <th scope="col" className="w-[12%]">
          RIR
        </th>
        <th scope="col">Volume</th>
      </tr>
    </thead>
    {exercises.map((ex, i) => {
      const empty = noSetsLabel(ex)
      const info = (
        <th
          scope="rowgroup"
          rowSpan={ex.sets.length || 1}
          className="border-t border-line py-3 pr-4 text-left align-top font-normal"
        >
          <ExerciseInfo ex={ex} />
        </th>
      )
      return (
        <tbody
          key={ex.exerciseId + i}
          // A darker line starts each exercise; softer ones split its sets.
          className="[&_td]:border-t [&_td]:border-line-soft [&_td]:py-2 [&_td]:text-right [&_td]:font-bold [&>tr:first-child>td]:border-line [&>tr:first-child>td]:pt-3 [&>tr:last-child>td]:pb-3"
        >
          {empty ? (
            <tr>
              {info}
              <td colSpan={5}>
                <span className="font-semibold text-ink-2">{empty}</span>
              </td>
            </tr>
          ) : (
            ex.sets.map((set, j) => {
              const volume = setVolume(set)
              return (
                <tr key={j}>
                  {j === 0 && info}
                  <td>
                    <span className="text-ink-2">{j + 1}</span>
                  </td>
                  <td>
                    {set.weight === null ? none : `${fullNumber(set.weight)} ${ex.unit ? UNIT_SHORT[ex.unit] : ""}`}
                  </td>
                  <td>{set.reps}</td>
                  <td>{set.rir ?? none}</td>
                  <td>{volume === null ? none : fullNumber(volume)}</td>
                </tr>
              )
            })
          )}
        </tbody>
      )
    })}
  </table>
)
