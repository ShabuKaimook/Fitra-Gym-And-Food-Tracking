import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { InfoGroup } from "@/components/InfoGroup"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { ProgressBar } from "@/components/ProgressBar"
import { TwoToneCard } from "@/components/TwoToneCard"
import { planEditPath, ROUTE_PATHS } from "@/constants/routePaths"
import { planSessions } from "@/pages/gym/plan/plan"
import { daysForWeek } from "@/services/WorkoutService/plans"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

// The active plan on Gym (1e): an orange header with the name and Edit, then its days, week and workouts done.
// The whole card opens All plans: the name's link stretches over it (after:inset-0); Edit sits above.
export const PlanCard = ({ plan }: { plan: TrainingPlan }) => {
  const count = planSessions(plan)
  return (
    <TwoToneCard
      // The card's line is drawn inside it, under the orange, so the orange has no pale edge.
      className="relative min-w-0 border-0 inset-ring inset-ring-line"
      // Orange header: the plan is "you" (design-system §1). Small text on orange stays bold.
      topClassName="flex items-start gap-3"
      bottomClassName="flex flex-col gap-3 bg-transparent"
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
          <InfoGroup label="Plan progress">
            <InfoItem value={String(daysForWeek(plan, plan.currentWeek).length)} label="Days a week" />
            <InfoItem value={String(plan.currentWeek)} unit={`of ${plan.weeks}`} label="Week" />
            <InfoItem value={String(count.done)} unit={`of ${count.total}`} label="Workouts" />
          </InfoGroup>
          <div className="flex items-center gap-2">
            <ProgressBar value={count.done} max={count.total} color="var(--color-activity)" className="flex-1" />
            <ChevronRight size={20} aria-hidden className="-mr-1.5 flex-none text-ink-3" />
          </div>
        </>
      }
    />
  )
}
