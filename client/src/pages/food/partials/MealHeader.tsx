import { IconButton } from "@/components/IconButton"
import { MealPicker } from "@/components/MealPicker"
import { TopBarTitle } from "@/components/TopBarTitle"
import type { Meal } from "@/services/FoodService/types/Food"
import { cn } from "cn"
import { ChevronLeft, X } from "lucide-react"

type Props = {
  meal: Meal
  onMeal: (meal: Meal) => void
  backTo: string
  /** The full heading, for screen readers: on screen the meal picker is the title. */
  heading: string
  /** The desktop top bar's breadcrumb, e.g. "Food / New food". */
  crumb: string
  /** From lg it heads a card: picker on the left, a close button on the right. */
  card?: boolean
}

// Back (mobile only) and the meal as a centred title you can change. Desktop also gets a breadcrumb
// in the top bar; the picker stays in the page. Food search and the food form use it.
export const MealHeader = ({ meal, onMeal, backTo, heading, crumb, card }: Props) => (
  <header className="page-header flex items-center gap-1">
    <TopBarTitle>
      <span className="text-sm text-ink-2">{crumb}</span>
    </TopBarTitle>
    <IconButton label="Back" size="xl" to={backTo} className="-ml-2.5 lg:hidden">
      <ChevronLeft size={22} aria-hidden />
    </IconButton>
    <h1 className="sr-only">{heading}</h1>
    <div className={cn("flex flex-1 justify-center", card && "lg:-ml-1 lg:justify-start")}>
      <MealPicker value={meal} onChange={onMeal} />
    </div>
    {/* Balances the back button so the picker is truly centred (mobile only, like the back button). */}
    {card && (
      <IconButton label="Close" size="lg" tone="muted" to={backTo} className="max-lg:hidden">
        <X size={20} aria-hidden />
      </IconButton>
    )}
    <span className="-mr-2.5 size-11 flex-none lg:hidden" aria-hidden />
  </header>
)
