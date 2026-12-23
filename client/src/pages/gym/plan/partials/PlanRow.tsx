import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { Collapse, CollapseChevron } from "@/components/Collapse"
import { planCopyPath } from "@/constants/routePaths"
import { latestDays } from "@/services/WorkoutService/plans"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Copy } from "lucide-react"
import { useId } from "react"
import { daysLine, formatPlanDates } from "../plan"
import { PlanDays } from "./PlanDays"
import { PlanMenu } from "./PlanMenu"

type Props = {
  plan: TrainingPlan
  library: Map<string, Exercise>
  open: boolean
  onToggle: () => void
  onShare: () => void
}

// A plan waiting to start or finished: its name, days and dates. Opens in place to its workouts and ⋯; a finished
// one can be used again, as a copy.
export const PlanRow = ({ plan, library, open, onToggle, onShare }: Props) => {
  const id = useId()
  const finished = plan.status === "finished"
  return (
    <li className="border-b border-line last:border-b-0">
      <div className="relative flex items-center gap-1 py-3 pr-3.5 pl-4 hover:bg-surface-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="m-0 flex items-center gap-1.5 text-lg font-extrabold tracking-tight">
            {/* The whole row opens it: the button stretches over it, under ⋯. */}
            <Button
              variant="plain"
              size="none"
              aria-expanded={open}
              aria-controls={id}
              onClick={onToggle}
              className="block min-w-0 truncate text-left after:absolute after:inset-0"
            >
              {plan.name}
            </Button>
            {finished && (plan.endedEarly ? <Badge>Ended early</Badge> : <Badge tone="activity">Done</Badge>)}
          </h3>
          <span className="truncate text-xs font-semibold text-ink-2">{daysLine(latestDays(plan))}</span>
          <span
            className={`truncate text-xs font-semibold tabular-nums ${finished ? "text-ink-2" : "text-primary-ink"}`}
          >
            {formatPlanDates(plan)}
          </span>
        </div>
        {open && <PlanMenu plan={plan} onShare={onShare} className="relative flex-none" />}
        <CollapseChevron open={open} size={20} className="text-ink-2" />
      </div>
      <Collapse id={id} open={open}>
        <div className="flex flex-col gap-3 px-4 pt-1 pb-4">
          <PlanDays title="Workouts" days={latestDays(plan)} library={library} />
          {finished && (
            <Button variant="outline" to={planCopyPath(plan.id)}>
              <Copy size={15} aria-hidden />
              Use again
            </Button>
          )}
        </div>
      </Collapse>
    </li>
  )
}
