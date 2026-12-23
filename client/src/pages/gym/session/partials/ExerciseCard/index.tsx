import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { InfoTip } from "@/components/InfoTip"
import { MAX_SETS } from "@/constants/exercise"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import { shortNumber } from "@/utils/shortNumber"
import { cn } from "cn"
import { MessageSquarePlus, MessageSquareText, Pencil, Plus } from "lucide-react"
import type { Dispatch } from "react"
import {
  doneSets,
  formatClock,
  placeholderFor,
  UNIT_SHORT,
  type SessionAction,
  type SessionExercise,
} from "../../utils/sessionHelper"
import { LabelledSection } from "./partials/LabelledSection"
import { SetRail } from "./partials/SetRail"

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
  /** Wide screens: no card or photo. The number and name sit on a line that starts the exercise. */
  labelled?: boolean
}

/** Phones: just the icon in a small box, with 44px to tap. */
const iconOnPhone =
  "max-sm:relative max-sm:size-8.5 max-sm:min-h-8.5 max-sm:rounded-[10px] max-sm:p-0 max-sm:before:absolute max-sm:before:-inset-1.25"

/** Dots on a skipped exercise; the rest of its sets show as +x. */
const MAX_DOTS = 3

// One exercise of the session: its target, its sets side by side, the picked set's numbers large with a pencil
// to log or change them, Add note and Add set. Skipped, it folds to one line with a few dots for its sets and Undo.
export const ExerciseCard = ({ ex, index, previous, dispatch, active, onEdit, onNote, labelled = false }: Props) => {
  const name = (tone?: string) => (
    <h2 className={cn("m-0 truncate text-base font-extrabold tracking-tight lg:text-lg", tone)}>{ex.name}</h2>
  )
  const sub = "text-xs font-semibold text-ink-2 tabular-nums"

  if (ex.skipped) {
    const done = doneSets(ex).length
    const more = ex.sets.length - MAX_DOTS
    const body = (
      <>
        <div className="flex min-w-0 flex-1 flex-col">
          {!labelled && name("text-ink-2")}
          <span className={sub}>
            {done ? `Skipped, ${shortNumber(done)} of ${shortNumber(ex.sets.length)} done` : "Skipped today"}
          </span>
        </div>
        {/* A dot per set, the ones done first and orange, then how many more. The line above says it in words. */}
        <span className="flex flex-none items-center gap-1" aria-hidden>
          {ex.sets.slice(0, MAX_DOTS).map((_, i) => (
            <span key={i} className={cn("size-2.5 rounded-full", i < done ? "bg-primary" : "bg-track")} />
          ))}
          {more > 0 && <span className="text-xs font-extrabold text-ink-2 tabular-nums">+{shortNumber(more)}</span>}
        </span>
        <Button
          variant="outline"
          className="rounded-xl px-3.5 text-sm"
          onClick={() => dispatch({ type: "skip", ex: index })}
        >
          Undo
        </Button>
      </>
    )
    return labelled ? (
      <LabelledSection index={index} name={ex.name} active={false}>
        <div className="flex items-center gap-3">{body}</div>
      </LabelledSection>
    ) : (
      <Card as="section" aria-label={ex.name} className="flex items-center gap-3 lg:px-5">
        {body}
      </Card>
    )
  }

  const full = ex.sets.length >= MAX_SETS
  const set = ex.sets[ex.picked]
  const last = previous?.[ex.picked]
  const { weight, reps } = set.done ? set : placeholderFor(ex, last)
  // Where the numbers under it come from.
  const status = set.done ? "logged" : `not logged yet${last ? ". Last session:" : ex.reps ? ". Target:" : ""}`
  // Grey like a placeholder until it's logged.
  const number = cn("text-2xl font-extrabold tracking-tight", set.done && "text-ink")

  const body = (
    <>
      <div className="flex items-center gap-3">
        {!labelled && <ExerciseThumb src={ex.photo} />}
        <div className="flex min-w-0 flex-1 flex-col">
          {!labelled && name()}
          <span className={sub}>
            {ex.added ? "Added for today" : `Target ${ex.targetSets} × ${ex.reps}`}
            {ex.restSeconds > 0 && `, rest ${formatClock(ex.restSeconds)}`}
          </span>
        </div>
        {/* What the numbers under the sets are. Level with the top of the name. */}
        <InfoTip label="What the numbers mean" side="bottom" className="-mt-1.5 -mr-1.5 mb-0 self-start">
          {ex.unit ? `${UNIT_SHORT[ex.unit]} × reps` : "Reps"} · RIR. RIR is how many more reps you could have done.
        </InfoTip>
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
          <span className="min-w-0">
            <span className="block text-xs text-ink-2">
              Set {ex.picked + 1}, {status}
            </span>
            {ex.unit && (
              <>
                <span className={number}>{weight || "–"}</span> {UNIT_SHORT[ex.unit]} ×{" "}
              </>
            )}
            <span className={number}>{reps || "–"}</span> reps
            {/* RIR is text here, so "0" (nothing left) still shows. */}
            {set.done && set.rir && (
              <span className="ml-3 inline-block rounded-full bg-canvas px-2.5 py-0.5 align-[3px] font-extrabold text-ink">
                {set.rir} RIR
              </span>
            )}
          </span>
          <span className="grid size-11 flex-none place-items-center text-primary-ink">
            <Pencil size={20} aria-hidden />
            <span className="sr-only">{set.done ? "Change" : "Log"}</span>
          </span>
        </Button>
      </div>

      {ex.note && <p className="m-0 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-2">{ex.note}</p>}

      {/* Skip apart on the left, so it isn't hit by mistake. Phones show the other two as icons. */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="mr-auto" onClick={() => dispatch({ type: "skip", ex: index })}>
          Skip
        </Button>
        <Button variant="outline" size="sm" className={iconOnPhone} onClick={onNote}>
          {ex.note ? <MessageSquareText size={15} aria-hidden /> : <MessageSquarePlus size={15} aria-hidden />}
          <span className="max-sm:sr-only">{ex.note ? "Edit note" : "Add note"}</span>
        </Button>
        <Button
          variant="soft"
          size="sm"
          className={cn(!full && iconOnPhone)}
          disabled={full}
          onClick={() => dispatch({ type: "addSet", ex: index })}
        >
          {full ? (
            `${MAX_SETS} sets is the most`
          ) : (
            <>
              <Plus size={15} aria-hidden />
              <span className="max-sm:sr-only">Add set</span>
            </>
          )}
        </Button>
      </div>
    </>
  )
  return labelled ? (
    <LabelledSection index={index} name={ex.name} active={active}>
      {body}
    </LabelledSection>
  ) : (
    <Card as="section" aria-label={ex.name} className="flex flex-col gap-3 lg:p-5">
      {body}
    </Card>
  )
}
