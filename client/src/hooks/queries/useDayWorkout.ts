import { startOfToday, toDateKey } from "@/utils/date"
import { useDaySessions } from "./useGym"
import { usePlannedWorkout } from "./usePlannedWorkout"

// What Gym and Home show for a day: `done`, the workouts logged on it, and `next`, the one to do next. A plan's days
// have no dates, so only today has a next one. next null = none.
export const useDayWorkout = (date: Date) => {
  const isToday = toDateKey(date) === toDateKey(startOfToday())
  const session = useDaySessions(date)
  const planned = usePlannedWorkout(date)
  // useSession shows the last day's workout until the new day's arrives; here that would be the wrong one.
  const loading = session.isPending || session.isPlaceholderData
  return {
    isPending: loading || planned.isPending,
    done: loading ? [] : (session.data ?? []),
    next: isToday ? (planned.data ?? null) : null,
  }
}
