import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { cn } from "cn"
import { Check, ChevronRight, Minus } from "lucide-react"
import type { Dispatch } from "react"
import { exerciseStatus, type SessionAction, type SessionExercise } from "../utils/sessionHelper"
import { AddExerciseButton } from "./AddExerciseButton"

type Props = {
  exercises: SessionExercise[]
  /** Index of the exercise shown in the middle column. */
  current: number
  elapsed: string
  dispatch: Dispatch<SessionAction>
  onAdd: () => void
  onFinish: () => void
}

// The wide screen's left column: every exercise with its status, Add exercise and Finish workout.
export const ExerciseList = ({ exercises, current, elapsed, dispatch, onAdd, onFinish }: Props) => (
  <Card as="nav" aria-label="Exercises" className="flex flex-col gap-1 p-3">
    <div className="px-2 pt-1 text-xs font-bold text-ink-2">Session</div>
    <div className="px-2 pb-2 text-2xl font-extrabold tracking-tight tabular-nums">{elapsed}</div>
    {exercises.map((ex, i) => {
      const status = exerciseStatus(ex)
      return (
        <Button
          key={ex.exerciseId + i}
          variant="plain"
          size="none"
          aria-current={i === current ? "step" : undefined}
          onClick={() => dispatch({ type: "select", ex: i })}
          className={cn(
            "min-h-10 justify-start gap-2 rounded-xl px-2 text-left text-sm font-bold whitespace-normal",
            i === current ? "bg-primary-50 text-primary-ink" : "text-ink hover:bg-surface-2",
            status === "skipped" && "text-ink-3 line-through",
          )}
        >
          {status === "done" ? (
            <Check size={15} className="flex-none text-activity" aria-label="Done" />
          ) : i === current ? (
            <ChevronRight size={15} className="flex-none" aria-hidden />
          ) : (
            <Minus size={15} className="flex-none text-ink-3" aria-hidden />
          )}
          {ex.name}
        </Button>
      )
    })}
    <AddExerciseButton variant="ghost" className="justify-start rounded-xl px-2" onClick={onAdd} />
    <Button className="mt-3" onClick={onFinish}>
      Finish workout
    </Button>
  </Card>
)
