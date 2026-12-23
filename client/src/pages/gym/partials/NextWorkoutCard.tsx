import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { Collapse, CollapseButton } from "@/components/Collapse"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { countOf } from "@/pages/gym/plan/plan"
import type { PlannedExercise, PlannedWorkout } from "@/services/WorkoutService/types/Workout"
import { formatRest } from "@/utils/date"
import { Play, Timer } from "lucide-react"
import { useId, useState } from "react"

// How many exercises show before the V.
const SHOWN = 3

const Exercises = ({ exercises }: { exercises: PlannedExercise[] }) => (
  <ul className="m-0 list-none p-0">
    {exercises.map((e) => (
      <li key={e.exerciseId} className="flex items-center gap-3 py-1 type-body text-ink-2 tabular-nums">
        <span className="min-w-0 flex-1 truncate font-bold text-ink">{e.name}</span>
        <span className="flex-none">{countOf(e.sets, "set")}</span>
        <span className="w-12 flex-none whitespace-nowrap">
          {e.reps}
          <span className="sr-only"> reps</span>
        </span>
        <span className="flex w-12 flex-none items-center gap-1">
          <Timer size={13} aria-hidden />
          <span className="sr-only">rest</span>
          {formatRest(e.restSeconds)}
        </span>
      </li>
    ))}
  </ul>
)

// The active plan's next workout (1e): where it sits in the plan, its name, Start workout and the first exercises;
// the V at the bottom opens the rest.
export const NextWorkoutCard = ({ workout }: { workout: PlannedWorkout }) => {
  const startWorkout = useStartWorkout()
  const [open, setOpen] = useState(false)
  const restId = useId()
  const { planDay, exercises } = workout
  const more = exercises.slice(SHOWN)
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="text-xs font-bold text-ink-2 tabular-nums">
            {planDay && `Week ${planDay.week} day ${planDay.day}, `}
            {countOf(exercises.length, "exercise")}
          </div>
          <h3 className="m-0 truncate text-xl font-extrabold tracking-tight">{workout.name}</h3>
        </div>
        {/* Asks first (useStartWorkout), then opens the session. */}
        <Button className="flex-none" onClick={() => startWorkout()}>
          <Play size={14} aria-hidden />
          Start workout
        </Button>
      </div>
      <div>
        <Exercises exercises={exercises.slice(0, SHOWN)} />
        {more.length > 0 && (
          <>
            <Collapse id={restId} open={open}>
              <Exercises exercises={more} />
            </Collapse>
            <CollapseButton
              open={open}
              onToggle={() => setOpen(!open)}
              what="all exercises"
              controls={restId}
              className="-mb-2"
            />
          </>
        )}
      </div>
    </Card>
  )
}
