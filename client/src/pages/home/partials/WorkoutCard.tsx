import { Button } from "@/components/Button"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { Play } from "lucide-react"
import type { PlannedWorkout } from "@/services/WorkoutService/types/Workout"

type Props = { workout: PlannedWorkout; isToday: boolean }

// The day's planned workout on Home: solid orange with a white Start workout, like Gym's Today card.
export const WorkoutCard = ({ workout, isToday }: Props) => {
  const startWorkout = useStartWorkout()
  return (
    <section
      className="flex min-w-0 items-center justify-between gap-3 rounded-3xl bg-linear-to-r from-primary from-30% to-primary/65 px-4 py-4 text-on-primary [grid-area:workout] lg:[grid-area:auto]"
      aria-labelledby="workout-title"
    >
      <div>
        <div className="text-xs font-bold">{isToday ? "Today's workout" : "Workout"}</div>
        <h2 id="workout-title" className="m-0 text-xl leading-6.5 font-extrabold tracking-tight">
          {workout.name}
        </h2>
        {/* Bold: white on orange is only 2.9:1, so small text here stays heavy (design-system §2). */}
        <div className="text-xs font-bold tabular-nums">
          {workout.exercises.length} exercises, about {workout.minutes} min
        </div>
      </div>
      <Button variant="inverse" onClick={() => startWorkout(workout.date)}>
        <Play size={14} aria-hidden />
        Start workout
      </Button>
    </section>
  )
}
