import { QUERY_KEYS } from "@/constants/queryKeys"
import { WorkoutService } from "@/services/WorkoutService"
import { toDateKey } from "@/utils/date"
import { useQuery } from "@tanstack/react-query"

// The active plan's workout to do on `date`: its next day, or `day` (from 1) when another was picked. data null = no
// active plan.
export const usePlannedWorkout = (date: Date, day?: number) => {
  const key = toDateKey(date)
  return useQuery({
    queryKey: QUERY_KEYS.plannedWorkout(key, day),
    queryFn: ({ signal }) => WorkoutService.getPlannedWorkout(key, day, { signal }),
  })
}
