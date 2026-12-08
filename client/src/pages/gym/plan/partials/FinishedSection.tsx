import { Badge } from "@/components/Badge"
import { ListItem } from "@/components/ListItem"
import { Skeleton } from "@/components/Skeleton"
import { planPath } from "@/constants/routePaths"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { PlanList } from "./PlanList"
import { RowLink } from "./RowLink"
import { PlanSection } from "./PlanSection"

type Props = {
  plans: TrainingPlan[]
  isPending: boolean
  /** A plan's date range, formatted; endedEarly changes the end date. */
  dates: (plan: TrainingPlan, endedEarly?: boolean) => string | undefined
}

// Plans that are over, marked Done or Ended early.
export const FinishedSection = ({ plans, isPending, dates }: Props) => (
  <PlanSection title="Finished" count={isPending ? undefined : plans.length}>
    {isPending ? (
      <Skeleton className="h-36 rounded-3xl" />
    ) : (
      <PlanList
        label="Finished"
        rows={plans}
        empty={{ title: "No finished plans", description: "Plans you finish or end early show up here." }}
        row={(p) => {
          const early = p.currentWeek < p.weeks
          return (
            <ListItem
              key={p.id}
              as={RowLink}
              to={planPath(p.id)}
              title={p.name}
              badge={early ? <Badge>Ended early</Badge> : <Badge tone="activity">Done</Badge>}
              subtitle={
                <>
                  <span className="block truncate">
                    {early
                      ? `${p.split}, week ${p.currentWeek} of ${p.weeks}`
                      : `${p.split}, ${p.weeks} week${p.weeks === 1 ? "" : "s"}`}
                  </span>
                  {dates(p, early) && <span className="block truncate">{dates(p, early)}</span>}
                </>
              }
            />
          )
        }}
      />
    )}
  </PlanSection>
)
