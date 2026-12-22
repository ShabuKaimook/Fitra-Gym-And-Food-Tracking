import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { input } from "@/components/Form"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { Check, Pencil, Plus, Weight, X } from "lucide-react"
import type { Dispatch } from "react"
import {
  formatClock,
  placeholderFor,
  UNIT_LABEL,
  UNIT_SHORT,
  type SessionAction,
  type SessionExercise,
} from "../utils/sessionHelper"

type Props = {
  ex: SessionExercise
  index: number
  previous: PreviousSet[] | undefined
  dispatch: Dispatch<SessionAction>
  onNote: () => void
  /** Wide screens: bigger inputs and the note under the sets. */
  large?: boolean
}

const fmtPrev = (p: PreviousSet | undefined, unit: boolean) =>
  !p ? "–" : unit && p.weight != null ? `${p.weight} × ${p.reps}` : `${p.reps} reps`

// One exercise of the session: its target, unit, a row per set (previous, weight, reps, done), Add note and
// Add set. Skipped, it folds to one line with Undo.
export const ExerciseCard = ({ ex, index, previous, dispatch, onNote, large = false }: Props) => {
  const weighted = ex.unit !== null
  const title = (
    <div className="flex min-w-0 flex-1 flex-col">
      <h2 className="m-0 truncate text-base font-extrabold tracking-tight lg:text-lg">{ex.name}</h2>
      <span className="text-xs font-semibold text-ink-2 tabular-nums">
        {ex.added ? "Added for today" : `Target ${ex.targetSets} × ${ex.reps}`}
        {ex.restSeconds > 0 && `, rest ${formatClock(ex.restSeconds)}`}
      </span>
    </div>
  )

  if (ex.skipped) {
    return (
      <Card tone="dashed" as="section" aria-label={ex.name} className="flex items-center gap-3">
        {title}
        <Badge>Skipped</Badge>
        <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "skip", ex: index })}>
          Undo
        </Button>
      </Card>
    )
  }

  const cols = weighted
    ? large
      ? "grid-cols-[2.25rem_5.5rem_minmax(0,7rem)_minmax(0,7rem)_2.75rem_2rem]"
      : "grid-cols-[1.25rem_minmax(0,1fr)_3.75rem_3.75rem_2.75rem_1.75rem]"
    : large
      ? "grid-cols-[2.25rem_5.5rem_minmax(0,7rem)_2.75rem_2rem]"
      : "grid-cols-[1.25rem_minmax(0,1fr)_3.75rem_2.75rem_1.75rem]"
  const canRemove = ex.sets.length > 1

  return (
    <Card as="section" aria-label={ex.name} className="flex flex-col gap-3 lg:p-5">
      <div className="flex items-center gap-3">
        <ExerciseThumb src={ex.photo} />
        {title}
        <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "skip", ex: index })}>
          Skip
        </Button>
      </div>

      {weighted && (
        <Badge tone="primary" className="gap-1">
          <Weight size={12} aria-hidden />
          Weight unit: {UNIT_LABEL[ex.unit!]}
        </Badge>
      )}

      <div role="table" aria-label={`${ex.name} sets`} className="flex flex-col gap-1.5">
        <div role="row" className={cn("grid items-center gap-1.5 text-xs font-bold text-ink-2 lg:gap-2", cols)}>
          <span role="columnheader" className="text-center">
            Set
          </span>
          <span role="columnheader">Previous</span>
          {weighted && (
            <span role="columnheader" className="text-center">
              Weight{large && ` (${UNIT_SHORT[ex.unit!]})`}
            </span>
          )}
          <span role="columnheader" className="text-center">
            Reps
          </span>
          <span role="columnheader" className="sr-only">
            Done
          </span>
          <span role="columnheader" className="sr-only">
            Remove
          </span>
        </div>
        {ex.sets.map((set, i) => {
          const ph = placeholderFor(ex, previous?.[i])
          const n = i + 1
          return (
            <div
              key={i}
              role="row"
              className={cn(
                "grid items-center gap-1.5 rounded-xl py-0.5 transition-colors lg:gap-2",
                cols,
                set.done && "bg-activity-tint",
              )}
            >
              <b role="cell" className="text-center text-sm tabular-nums">
                {n}
              </b>
              <span role="cell" className="truncate text-sm text-ink-2 tabular-nums">
                {fmtPrev(previous?.[i], weighted)}
              </span>
              {weighted && (
                <span role="cell">
                  <input
                    className={cn(input, "px-1 text-center font-bold", large && "min-h-12")}
                    inputMode="decimal"
                    aria-label={`Set ${n} weight, ${UNIT_SHORT[ex.unit!]}`}
                    placeholder={ph.weight}
                    value={set.weight}
                    onChange={(e) =>
                      dispatch({ type: "edit", ex: index, set: i, field: "weight", value: e.target.value })
                    }
                  />
                </span>
              )}
              <span role="cell">
                <input
                  className={cn(input, "px-1 text-center font-bold", large && "min-h-12")}
                  inputMode="numeric"
                  aria-label={`Set ${n} reps`}
                  placeholder={ph.reps}
                  value={set.reps}
                  onChange={(e) => dispatch({ type: "edit", ex: index, set: i, field: "reps", value: e.target.value })}
                />
              </span>
              <span role="cell">
                <Button
                  variant="plain"
                  size="none"
                  aria-label={`Set ${n} done`}
                  aria-pressed={set.done}
                  onClick={() => dispatch({ type: "toggle", ex: index, set: i, now: Date.now(), placeholder: ph })}
                  className={cn(
                    "size-11 rounded-xl border",
                    set.done
                      ? "border-activity bg-activity text-on-primary"
                      : "border-line bg-surface-2 text-ink-3 hover:text-ink",
                  )}
                >
                  <Check size={18} strokeWidth={3} aria-hidden />
                </Button>
              </span>
              <span role="cell">
                {/* One set always stays: Skip drops the whole exercise. */}
                {canRemove && (
                  <Button
                    variant="plain"
                    size="none"
                    aria-label={`Remove set ${n}`}
                    onClick={() => dispatch({ type: "removeSet", ex: index, set: i })}
                    className="size-8 rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
                  >
                    <X size={16} aria-hidden />
                  </Button>
                )}
              </span>
            </div>
          )
        })}
      </div>

      {ex.note && <p className="m-0 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-2">{ex.note}</p>}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onNote}>
          <Pencil size={14} aria-hidden />
          {ex.note ? "Edit note" : "Add note"}
        </Button>
        <Button
          variant="soft"
          size="sm"
          className="flex-1 lg:flex-none"
          onClick={() => dispatch({ type: "addSet", ex: index })}
        >
          <Plus size={16} aria-hidden />
          Add set
        </Button>
      </div>
    </Card>
  )
}
