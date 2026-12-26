import { QUERY_KEYS } from "@/constants/queryKeys"
import { FoodService } from "@/services/FoodService"
import { toDateKey } from "@/utils/date"
import { useQuery } from "@tanstack/react-query"

// What was logged on `date`.
export const useFoodEntries = (date: Date) => {
  const key = toDateKey(date)
  return useQuery({
    queryKey: QUERY_KEYS.entries(key),
    queryFn: ({ signal }) => FoodService.getEntries(key, { signal }),
  })
}
