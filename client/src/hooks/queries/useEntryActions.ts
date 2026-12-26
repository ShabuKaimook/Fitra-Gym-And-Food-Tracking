import { FoodService } from "@/services/FoodService"
import { useMutation, useQueryClient } from "@tanstack/react-query"

// Every daily total (any range may include the day), the day's entries and the recent list.
const useRefreshTotals = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [["calories"], ["macros"], ["micronutrients"], ["entries"], ["foods", "recent"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    )
}

export const useRemoveEntry = () => useMutation({ mutationFn: FoodService.removeEntry, onSuccess: useRefreshTotals() })

export const useRestoreEntry = () =>
  useMutation({ mutationFn: FoodService.restoreEntry, onSuccess: useRefreshTotals() })

export const useUpdateEntry = () => useMutation({ mutationFn: FoodService.updateEntry, onSuccess: useRefreshTotals() })
