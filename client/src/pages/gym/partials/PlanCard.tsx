import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { ProgressBar } from "@/components/ProgressBar"
import { TwoToneCard } from "@/components/TwoToneCard"
import { planEditPath, ROUTE_PATHS } from "@/constants/routePaths"
import { countOf, daysAWeek, planSessions } from "@/pages/gym/plan/plan"
import { muted } from "@/pages/home/partials/ui"
import { daysForWeek } from "@/services/WorkoutService/plans"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

// The active plan on Gym (1e): an orange header with the name and Edit, then how long it is and how far along.
// The whole card opens All plans: the name's link stretches over it (after:inset-0); Edit sits above.
export const PlanCard = ({ plan }: { plan: TrainingPlan }) => {
  const count = planSessions(plan)
  return (
    <TwoToneCard
      // The card's line is drawn inside it, under the orange, so the orange has no pale edge.
      className="relative min-w-0 border-0 inset-ring inset-ring-line"
      // Orange header: the plan is "you" (design-system §1). Small text on orange stays bold.
      topClassName="flex items-start gap-3"
      bottomClassName="flex items-center gap-3 bg-transparent py-3 pr-3 pl-4"
      top={
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Badge className="bg-on-primary/20 text-on-primary">Active plan</Badge>
            <h3 className="m-0 truncate text-lg font-extrabold tracking-tight">
              <Link to={ROUTE_PATHS.PLANS} className="text-inherit no-underline after:absolute after:inset-0">
                {plan.name}
              </Link>
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            to={planEditPath(plan.id)}
            className="relative border border-on-primary/70 text-on-primary hover:bg-transparent"
          >
            Edit<span className="sr-only"> plan</span>
          </Button>
        </>
      }
      bottom={
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className={muted}>
              {daysAWeek(daysForWeek(plan, plan.currentWeek).length)}, {countOf(plan.weeks, "week")}
            </div>
            <div className="flex items-center gap-2.5">
              <ProgressBar value={count.done} max={count.total} color="var(--color-activity)" className="flex-1" />
              <span className={`${muted} whitespace-nowrap`}>
                Week {plan.currentWeek} of {plan.weeks}
              </span>
            </div>
          </div>
          <ChevronRight size={20} aria-hidden className="flex-none text-ink-3" />
        </>
      }
    />
  )
}
