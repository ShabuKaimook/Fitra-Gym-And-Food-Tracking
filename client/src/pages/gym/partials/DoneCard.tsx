import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { historyPath } from "@/constants/routePaths"
import { countOf } from "@/pages/gym/plan/plan"
import { dayTitle } from "@/services/WorkoutService/plans"
import type { PlannedWorkout, WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { Check } from "lucide-react"

type Props = {
  workout: WorkoutLog
  /** "Done today", or "Done" on another day. */
  label: string
  /** What the plan has next; null = don't say. */
  next: PlannedWorkout | null
}

// A day whose workout is logged: its name, a way to see it (History), and what comes next.
export const DoneCard = ({ workout, label, next }: Props) => (
  <Card className="flex flex-col gap-3">
    <div className="flex items-center gap-3">
      <span className="grid size-11 flex-none place-items-center rounded-full bg-primary-50 text-primary">
        <Check size={22} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="text-xs font-bold text-ink-2">{label}</div>
        <h3 className="m-0 truncate text-xl font-extrabold tracking-tight">{workout.name}</h3>
      </div>
      <Button variant="outline" className="flex-none" to={historyPath(workout.date)}>
        See workout
      </Button>
    </div>
    {next && (
      <div className="flex items-center gap-2 border-t border-line-soft pt-3">
        <span className="flex-none text-xs text-ink-2">Next time</span>
        <span className="min-w-0 flex-1 truncate text-sm font-extrabold">{dayTitle(next.planDay?.day, next.name)}</span>
        <span className="flex-none text-xs text-ink-2 tabular-nums">{countOf(next.exercises.length, "exercise")}</span>
      </div>
    )}
  </Card>
)
