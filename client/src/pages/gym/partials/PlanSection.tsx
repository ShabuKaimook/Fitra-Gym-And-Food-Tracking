import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Plus } from "lucide-react"
import { NoPlanCard } from "./NoPlanCard"
import { PlanCard } from "./PlanCard"

type Props = { plan: TrainingPlan | null | undefined; isPending: boolean }

// The active plan under a title line with All plans and New plan.
export const PlanSection = ({ plan, isPending }: Props) => (
  <section aria-label="Plan" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex min-h-9 items-center gap-2">
      <h2 className="m-0 type-card-title font-extrabold">Plan</h2>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLANS}>
          All plans
        </Button>
        {/* With no plan, the card itself is the Start a plan call to action, so this would repeat it. */}
        {plan && (
          <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLAN_NEW}>
            <Plus size={15} aria-hidden />
            New plan
          </Button>
        )}
      </div>
    </div>
    {isPending ? <Skeleton className="h-28 rounded-3xl" /> : plan ? <PlanCard plan={plan} /> : <NoPlanCard />}
  </section>
)
