import { QUERY_KEYS } from "@/constants/queryKeys"
import { FoodService } from "@/services/FoodService"
import type { Goals } from "@/services/FoodService/types/Food"
import { startOfToday, toDateKey } from "@/utils/date"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useGoals = () =>
  useQuery({ queryKey: QUERY_KEYS.goals, queryFn: ({ signal }) => FoodService.getGoals({ signal }) })

// Saving changes today's targets too, so every daily total refreshes.
export const useSetGoals = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (goals: Goals) => FoodService.setGoals({ date: toDateKey(startOfToday()), goals }),
    onSuccess: () =>
      Promise.all(
        [["goals"], ["calories"], ["macros"], ["micronutrients"], ["water"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  })
}
