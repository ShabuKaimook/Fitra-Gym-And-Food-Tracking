import { Card } from "@/components/Card"
import { Skeleton } from "@/components/Skeleton"
import type { useDayWorkout } from "@/hooks/queries/useDayWorkout"
import { muted } from "@/pages/home/partials/ui"
import { DoneCard } from "./DoneCard"
import { NextWorkoutCard } from "./NextWorkoutCard"

type Props = { date: Date; isToday: boolean; workout: ReturnType<typeof useDayWorkout> }

// Today: the plan's next workout, or the one already done. Another day: the workout logged then.
export const WorkoutSection = ({ date, isToday, workout: { isPending, done, next } }: Props) => {
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long" })
  const title = !isToday ? weekday : done ? "Today" : "Next workout"
  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
      {isPending ? (
        <Skeleton className="h-44 rounded-3xl" />
      ) : done ? (
        <DoneCard workout={done} label={isToday ? "Done today" : "Done"} next={next} />
      ) : next ? (
        <NextWorkoutCard workout={next} />
      ) : (
        <Card className="flex flex-col gap-0.5">
          <h3 className="m-0 text-lg font-extrabold tracking-tight">{isToday ? "Nothing next yet" : "No workout"}</h3>
          <p className={`${muted} m-0`}>
            {isToday ? "Start a plan and its next workout shows here." : "Nothing was logged this day."}
          </p>
        </Card>
      )}
    </section>
  )
}
