import { Button } from "@/components/Button"
import { EXERCISE_STATUS } from "@/constants/exercise"
import { cn } from "cn"
import { Play } from "lucide-react"
import type { Dispatch } from "react"
import { exerciseStatus, type SessionAction, type SessionExercise } from "../utils/sessionHelper"
import { scrollIntoViewSmooth } from "../utils/scrollIntoViewSmooth"
import { AddExerciseButton } from "./AddExerciseButton"
import { PauseButton } from "./PauseButton"

type Props = {
  /** false: the button is Start, not Finish. */
  started: boolean
  onStart: () => void
  paused: boolean
  onPause: () => void
  exercises: SessionExercise[]
  /** Index of the exercise shown in the middle column. */
  current: number
  elapsed: string
  dispatch: Dispatch<SessionAction>
  onAdd: () => void
  onFinish: () => void
}

// The wide screen's left column: every exercise with its status dot, Add exercise and Finish workout. Picking
// one scrolls to it.
export const ExerciseList = ({
  started,
  onStart,
  paused,
  onPause,
  exercises,
  current,
  elapsed,
  dispatch,
  onAdd,
  onFinish,
}: Props) => (
  <nav aria-label="Exercises" className="sticky top-20 flex flex-col gap-1">
    <div className="px-2 pt-1 text-xs font-bold text-ink-2">Session</div>
    <div className="flex items-center justify-between gap-2 px-2 pb-2">
      <div className={cn("text-2xl font-extrabold tracking-tight tabular-nums", (!started || paused) && "text-ink-3")}>
        {elapsed}
      </div>
      {started && <PauseButton paused={paused} onClick={onPause} />}
    </div>
    {exercises.map((ex, i) => {
      const status = exerciseStatus(ex)
      return (
        <Button
          key={ex.exerciseId + i}
          variant="plain"
          size="none"
          aria-current={i === current ? "step" : undefined}
          onClick={() => {
            dispatch({ type: "select", ex: i })
            scrollIntoViewSmooth(document.getElementById(`exercise-${i}`))
          }}
          className={cn(
            "min-h-10 justify-start gap-2 rounded-xl px-2 text-left text-sm font-bold whitespace-normal",
            i === current ? "bg-primary-50 text-primary-ink" : "text-ink hover:bg-surface-2",
            status === EXERCISE_STATUS.skipped && "text-ink-3 line-through",
          )}
        >
          {/* Solid: done. Orange ring: being done. Grey ring: still to do. */}
          <span
            className={cn(
              "size-3 flex-none rounded-full border-3",
              status === EXERCISE_STATUS.done
                ? "border-primary bg-primary"
                : i === current
                  ? "border-primary"
                  : "border-track",
            )}
            aria-hidden
          />
          {status === EXERCISE_STATUS.done && <span className="sr-only">Done:</span>}
          {ex.name}
        </Button>
      )
    })}
    {!paused && <AddExerciseButton variant="ghost" className="justify-start rounded-xl px-2" onClick={onAdd} />}
    <Button className="mt-3" onClick={started ? onFinish : onStart}>
      {!started && <Play size={16} aria-hidden />}
      {started ? "Finish workout" : "Start workout"}
    </Button>
  </nav>
)
