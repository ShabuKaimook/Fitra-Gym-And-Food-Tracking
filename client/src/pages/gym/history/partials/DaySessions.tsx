import { Button } from "@/components/Button"
import { Collapse, CollapseChevron } from "@/components/Collapse"
import type { WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { formatTime } from "@/utils/date"
import { useId, useState } from "react"
import { Workout } from "./Workout"

// One of a day's workouts, under a row that folds it away.
const Section = ({ workout }: { workout: WorkoutLog }) => {
  const [open, setOpen] = useState(true)
  const id = useId()
  return (
    <div className="flex flex-col">
      <Button
        variant="plain"
        size="none"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-1 text-left"
      >
        <span className="min-w-0 truncate type-card-title font-extrabold">
          {workout.name}
          <span className="ml-2 text-xs font-bold text-ink-2 tabular-nums">{formatTime(workout.startedAt)}</span>
        </span>
        <CollapseChevron open={open} />
      </Button>
      <Collapse id={id} open={open} innerClassName="flex flex-col gap-3">
        <Workout workout={workout} />
      </Collapse>
    </div>
  )
}

// A day with more than one workout: each in its own section, in the order they were done.
export const DaySessions = ({ workouts }: { workouts: WorkoutLog[] }) => (
  <div className="flex flex-col gap-3">
    {workouts.map((w) => (
      <Section key={w.id} workout={w} />
    ))}
  </div>
)
