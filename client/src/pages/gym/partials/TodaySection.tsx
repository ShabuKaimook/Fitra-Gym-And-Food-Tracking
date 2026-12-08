import { Skeleton } from "@/components/Skeleton"
import type { PlannedWorkout } from "@/services/WorkoutService/types/Workout"
import { TodayPlanCard } from "./TodayPlanCard"

type Props = {
  /** "Today", or the weekday of the picked day. */
  title: string
  workout: PlannedWorkout | null | undefined
  isPending: boolean
}

// The picked day's workout under its title (null workout = rest day).
export const TodaySection = ({ title, workout, isPending }: Props) => (
  <section aria-label={title} className="flex flex-col gap-2.5">
    <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
    {isPending ? <Skeleton className="h-44 rounded-3xl" /> : <TodayPlanCard workout={workout ?? null} />}
  </section>
)
