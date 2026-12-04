import { QUERY_KEYS } from "@/constants/queryKeys"
import { FoodService } from "@/services/FoodService"
import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const PAGE_SIZE = 10

const firstPage = { initialPageParam: 0, getNextPageParam: (last: { nextOffset: number | null }) => last.nextOffset }

// Foods matching `query`, a page at a time (fetchNextPage for the next). Keeps the last results on screen
// while the next search loads. `data` is undefined until the first page; flatten with data.pages.
export const useFoodSearch = (query: string) =>
  useInfiniteQuery({
    queryKey: QUERY_KEYS.foodSearch(query.trim().toLowerCase()),
    queryFn: ({ pageParam, signal }) =>
      FoodService.searchFoods(query, { offset: pageParam, limit: PAGE_SIZE }, { signal }),
    placeholderData: keepPreviousData,
    ...firstPage,
  })

// Foods logged before matching `query`, most recent first, a page at a time.
export const useRecentFoods = (query: string) =>
  useInfiniteQuery({
    queryKey: QUERY_KEYS.recentFoods(query.trim().toLowerCase()),
    queryFn: ({ pageParam, signal }) =>
      FoodService.getRecentFoods(query, { offset: pageParam, limit: PAGE_SIZE }, { signal }),
    placeholderData: keepPreviousData,
    ...firstPage,
  })

// One food; disabled (data undefined) while id is null.
export const useFood = (id: string | null) =>
  useQuery({
    queryKey: QUERY_KEYS.food(id ?? ""),
    queryFn: ({ signal }) => FoodService.getFood(id!, { signal }),
    enabled: id !== null,
  })

export const useCreateFood = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: FoodService.createFood,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.foods }),
  })
}

export const useUpdateFood = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: FoodService.updateFood,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.foods }),
  })
}
