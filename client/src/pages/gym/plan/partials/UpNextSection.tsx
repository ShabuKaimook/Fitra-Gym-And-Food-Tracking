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
  /** A plan's date range, formatted. */
  dates: (plan: TrainingPlan) => string | undefined
}

// Plans waiting to start, numbered in start order.
export const UpNextSection = ({ plans, isPending, dates }: Props) => (
  <PlanSection title="Up next" count={isPending ? undefined : plans.length}>
    {isPending ? (
      <Skeleton className="h-36 rounded-3xl" />
    ) : (
      <PlanList
        label="Up next"
        rows={plans}
        empty={{
          title: "Nothing up next",
          description: "A new plan waits here when one is already running.",
        }}
        row={(p, i) => (
          <ListItem
            key={p.id}
            as={RowLink}
            to={planPath(p.id)}
            start={
              <span className="grid size-9 flex-none place-items-center rounded-xl bg-surface-2 text-sm font-extrabold text-ink-2 tabular-nums">
                {i + 1}
              </span>
            }
            title={p.name}
            subtitle={
              <>
                <span className="block truncate">
                  {p.split}, {p.weeks} week{p.weeks === 1 ? "" : "s"}
                </span>
                <span className="block truncate text-primary-ink">{dates(p)}</span>
              </>
            }
          />
        )}
      />
    )}
  </PlanSection>
)
