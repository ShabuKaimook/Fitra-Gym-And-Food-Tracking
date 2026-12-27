import { SearchInput } from "@/components/SearchInput"
import { ToggleChipGroup } from "@/components/ToggleChip/ToggleChipGroup"
import { foodEditPath, ROUTE_PATHS } from "@/constants/routePaths"
import { useFoodSearch, useRecentFoods } from "@/hooks/queries/useFoods"
import { useDeferredValue, useState } from "react"
import { MealHeader } from "../partials/MealHeader"
import { useFoodLog } from "./hooks/useFoodLog"
import { AddFoodLink } from "./partials/AddFoodLink"
import { FoodList } from "./partials/FoodList"

const TABS = [
  { value: "all", label: "All" },
  { value: "recent", label: "Recent" },
] as const

// Food log (wireframe 1j): search, then a food opens its form to set the amount and add it to a meal.
const FoodLogPage = () => {
  const log = useFoodLog()
  const { meal, mealLabel } = log
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<"all" | "recent">("all")
  const deferred = useDeferredValue(query)
  const search = useFoodSearch(deferred)
  const recent = useRecentFoods(deferred)

  const q = query.trim().toLowerCase()
  const result = tab === "all" ? search : recent
  const newFoodUrl = `${ROUTE_PATHS.FOOD_CREATE}?${log.query}${q ? `&${new URLSearchParams({ name: query.trim() })}` : ""}`

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Exactly the visible height, so the list scrolls inside it. Subtracts AppLayout's main padding:
          mobile 20px top + 96px bottom (the bottom nav and a gap); desktop the 56px top bar + 24px + 32px. */}
      <section
        className={`flex h-[calc(100dvh-116px-env(safe-area-inset-bottom))] min-w-0 flex-col gap-3 lg:h-[calc(100dvh-112px)]`}
      >
        <MealHeader
          meal={meal}
          onMeal={log.setMeal}
          backTo={ROUTE_PATHS.HOME}
          heading={`Add to ${mealLabel}`}
          crumb="Food / Food search"
        />
        <SearchInput label="Search foods" value={query} onChange={setQuery} />
        <div className="flex items-center gap-2">
          <ToggleChipGroup mode="single" size="sm" label="Show" options={TABS} value={tab} onChange={setTab} />
          <div className="ml-auto">
            <AddFoodLink to={newFoodUrl} />
          </div>
        </div>

        <FoodList
          foods={result.data?.pages.flatMap((p) => p.foods)}
          hasMore={result.hasNextPage}
          loadingMore={result.isFetchingNextPage}
          onLoadMore={result.fetchNextPage}
          emptyText={tab === "recent" && !q ? "Nothing logged yet" : `No foods match “${query.trim()}”`}
          foodUrl={(f) => `${foodEditPath(f.id)}?${log.query}`}
          onQuickAdd={log.quickAdd}
          adding={log.adding}
        />
      </section>
    </div>
  )
}

export default FoodLogPage
