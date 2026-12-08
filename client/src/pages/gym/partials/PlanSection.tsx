import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Plus } from "lucide-react"
import { PlanCard } from "./PlanCard"

type Props = {
  /** Section title: "Plan" on Gym, "Active" on All plans. */
  title: string
  plan: TrainingPlan | null | undefined
  isPending: boolean
  /** Shown under the split on the card (All plans). */
  dates?: string
  /** Adds an "All plans" link on the title line (Gym; the All plans page is already there). */
  allPlansLink?: boolean
}

// The active plan under a title line with New plan (and All plans on Gym): the Gym page's Plan section and
// the All plans page's Active section.
export const PlanSection = ({ title, plan, isPending, dates, allPlansLink }: Props) => (
  <section aria-label={title} className="flex min-w-0 flex-col gap-2.5">
    <div className="flex min-h-9 items-center gap-2">
      <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
      <div className="ml-auto flex items-center gap-1">
        {allPlansLink && (
          <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLANS}>
            All plans
          </Button>
        )}
        {/* With no plan, the card itself is the Start a plan call to action, so this would repeat it. */}
        {plan && (
          <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLAN_NEW}>
            <Plus size={15} aria-hidden />
            New plan
          </Button>
        )}
      </div>
    </div>
    {isPending ? <Skeleton className="h-28 rounded-3xl" /> : <PlanCard plan={plan ?? null} dates={dates} />}
  </section>
)
