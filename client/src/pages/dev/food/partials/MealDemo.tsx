import { Button } from "@/components/Button"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { MealCard } from "@/pages/food/partials/MealCard"
import type { FoodEntry } from "@/services/FoodService/types/Food"
import { useState } from "react"
import { Block } from "./Block"
import { SAMPLE_ENTRIES } from "../demo"

const noop = () => {}

export const MealDemo = () => {
  const [entries, setEntries] = useState<FoodEntry[]>(SAMPLE_ENTRIES)
  const remove = (entry: FoodEntry) => setEntries((list) => list.filter((e) => e.id !== entry.id))
  return (
    <>
      <Block name="MealCard (swipe left to delete)" from="pages/food/partials/MealCard">
        <MealCard label="Breakfast" entries={entries} addUrl={ROUTE_PATHS.DEV_FOOD} onDelete={remove} onOpen={noop} />
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setEntries(SAMPLE_ENTRIES)}>
          Reset
        </Button>
      </Block>
      <Block name="MealCard, empty" from="pages/food/partials/MealCard">
        <MealCard label="Lunch" entries={[]} addUrl={ROUTE_PATHS.DEV_FOOD} onDelete={noop} onOpen={noop} />
      </Block>
    </>
  )
}
