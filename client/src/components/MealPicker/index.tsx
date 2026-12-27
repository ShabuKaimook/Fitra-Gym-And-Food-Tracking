import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMeals } from "@/hooks/queries/useMeals"
import type { Meal } from "@/services/FoodService/types/Food"

type Props = { value: Meal; onChange: (meal: Meal) => void }

// Dropdown for Breakfast / Lunch / Dinner / Snacks, styled as a page title: the food log and food form headers.
export const MealPicker = ({ value, onChange }: Props) => {
  const meals = useMeals().data ?? []
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Meal)}>
      <SelectTrigger
        aria-label="Meal"
        // Sized to the chosen meal; [&_svg] sizes the chevron the select adds.
        className="w-auto gap-1.5 rounded-lg border-0 bg-transparent px-1 text-xl font-extrabold tracking-tight focus-visible:outline-none lg:text-2xl [&_svg]:size-5 [&_svg]:text-ink"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="center" sideOffset={6}>
        {meals.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            {m.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
