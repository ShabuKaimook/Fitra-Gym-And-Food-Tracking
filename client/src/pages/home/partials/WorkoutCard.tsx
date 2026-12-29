import { Button } from "@/components/Button"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { historyPath } from "@/constants/routePaths"
import { countOf } from "@/pages/gym/plan/plan"
import { dayTitle } from "@/services/WorkoutService/plans"
import type { PlannedWorkout, WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { Play } from "lucide-react"

type Props = {
  /** The workouts logged that day, in order. */
  done: WorkoutLog[]
  /** The plan's next one, today only. Neither = a day with no plan, today. */
  next: PlannedWorkout | null
  isToday: boolean
}

// The day's workout on Home, solid orange: the plan's next one with Start workout, or the last one done with See
// workout. With no plan, Start workout offers a free one.
export const WorkoutCard = ({ done: all, next, isToday }: Props) => {
  const done = all.at(-1)
  const startWorkout = useStartWorkout()
  const label = done ? (isToday ? "Done today" : "Workout") : next ? "Next workout" : "Today"
  const detail = done
    ? all.length > 1
      ? `${all.length} workouts`
      : next
        ? `Next time ${dayTitle(next.planDay?.day, next.name)}`
        : `${countOf(done.exercises.length, "exercise")}, ${done.minutes} min`
    : next
      ? `${countOf(next.exercises.length, "exercise")}, about ${next.minutes} min`
      : "You have no plan yet"
  return (
    <section
      className="flex min-w-0 items-center justify-between gap-3 rounded-3xl bg-linear-to-r from-primary from-30% to-primary/65 px-4 py-4 text-on-primary [grid-area:workout] lg:[grid-area:auto]"
      aria-labelledby="workout-title"
    >
      <div className="min-w-0">
        <div className="text-xs font-bold">{label}</div>
        <h2 id="workout-title" className="m-0 truncate text-xl leading-6.5 font-extrabold tracking-tight">
          {(done ?? next)?.name ?? "Free workout"}
        </h2>
        {/* Bold: white on orange is only 2.9:1, so small text here stays heavy (design-system §2). */}
        <div className="truncate text-xs font-bold tabular-nums">{detail}</div>
      </div>
      {done ? (
        <Button variant="inverse" className="flex-none" to={historyPath(done.date)}>
          See workout
        </Button>
      ) : (
        <Button variant="inverse" className="flex-none" onClick={() => startWorkout()}>
          <Play size={14} aria-hidden />
          Start workout
        </Button>
      )}
    </section>
  )
}
