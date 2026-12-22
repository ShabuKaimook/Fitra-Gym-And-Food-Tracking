import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { Pencil, Plus } from "lucide-react"
import type { Dispatch } from "react"
import { formatClock, placeholderFor, UNIT_SHORT, type SessionAction, type SessionExercise } from "../session"
import { SetRail } from "./SetRail"

type Props = {
  ex: SessionExercise
  index: number
  previous: PreviousSet[] | undefined
  dispatch: Dispatch<SessionAction>
  /** This is the exercise being done. */
  active: boolean
  /** Opens the picked set's weight and reps. */
  onEdit: () => void
  onNote: () => void
}

// One exercise of the session: its target, its sets side by side, the picked set's numbers large with a pencil
// to log or change them, Add note and Add set. Skipped, it folds to one line with Undo.
export const ExerciseCard = ({ ex, index, previous, dispatch, active, onEdit, onNote }: Props) => {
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

  const set = ex.sets[ex.picked]
  const last = previous?.[ex.picked]
  const { weight, reps } = set.done ? set : placeholderFor(ex, last)
  // Where the numbers under it come from.
  const status = set.done ? "logged" : `not logged yet${last ? ". Last session:" : ex.reps ? ". Target:" : ""}`
  // Grey like a placeholder until it's logged.
  const number = cn("text-2xl font-extrabold tracking-tight", set.done && "text-ink")

  return (
    <Card as="section" aria-label={ex.name} className="flex flex-col gap-3 lg:p-5">
      <div className="flex items-center gap-3">
        <ExerciseThumb src={ex.photo} />
        {title}
        <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "skip", ex: index })}>
          Skip
        </Button>
      </div>

      <SetRail
        ex={ex}
        previous={previous}
        active={active}
        onPick={(i) => dispatch({ type: "pickSet", ex: index, set: i })}
      />

      {/* The whole line opens the pop-up, not just the pencil: an easier target mid-workout. */}
      <div className="grid border-t border-line pt-2">
        <Button
          variant="plain"
          size="none"
          onClick={onEdit}
          className={cn(
            "-mx-2 justify-between gap-3 rounded-xl px-2 py-1 text-left text-sm font-bold tabular-nums",
            set.done ? "text-ink-2" : "text-ink-3",
          )}
        >
          <span>
            <span className="block text-xs text-ink-2">
              Set {ex.picked + 1}, {status}
            </span>
            {ex.unit && (
              <>
                <span className={number}>{weight || "–"}</span> {UNIT_SHORT[ex.unit]} ×{" "}
              </>
            )}
            <span className={number}>{reps || "–"}</span> reps
          </span>
          <span className="grid size-11 flex-none place-items-center text-primary-ink">
            <Pencil size={20} aria-hidden />
            <span className="sr-only">{set.done ? "Change" : "Log"}</span>
          </span>
        </Button>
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
