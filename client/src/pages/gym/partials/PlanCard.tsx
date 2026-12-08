import { Badge } from "@/components/Badge"
import { Card } from "@/components/Card"
import { Button } from "@/components/Button"
import { TwoToneCard } from "@/components/TwoToneCard"
import { ProgressBar } from "@/components/ProgressBar"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { muted } from "@/pages/home/partials/ui"
import { planPath, ROUTE_PATHS } from "@/constants/routePaths"
import { Link } from "react-router-dom"
import { CalendarDays, ChevronRight, Plus } from "lucide-react"

// The active plan (1e): an orange header with the name and Edit, then a white body with the split and how
// far through it you are; the same on every screen. Sits under the Gym page's "Plan" header (New plan).
// plan null = no plan yet: a dashed empty slot with Start a plan, like Home's "Not recorded" tiles.
// dates: "Mon 16 Nov – Sun 7 Feb", shown under the split when given (All plans).
// shortcut: Edit does nothing yet; wire it to an edit plan screen once built.
export const PlanCard = ({ plan, dates }: { plan: TrainingPlan | null; dates?: string }) => {
  if (!plan) {
    return (
      // Dashed like Home's "Not recorded" tiles: an empty slot waiting to be filled.
      <Card tone="dashed" className="flex min-w-0 flex-col items-start gap-2">
        <div className="flex flex-col gap-0.5">
          <h3 className="m-0 text-sm leading-6 font-extrabold tracking-tight text-ink-2">No active plan</h3>
          <p className={`${muted} m-0`}>A plan runs one of your splits for a set number of weeks.</p>
        </div>
        <Button variant="soft" size="sm" to={ROUTE_PATHS.PLAN_NEW}>
          <Plus size={13} aria-hidden />
          Start a plan
        </Button>
      </Card>
    )
  }

  return (
    // The whole card opens the plan: the name's link stretches over it (after:inset-0); Edit sits above.
    <TwoToneCard
      className="relative min-w-0 transition-shadow hover:shadow-md"
      // Orange header: the plan is "you" (design-system §1). Small text on orange stays bold.
      topClassName="flex items-start gap-3 bg-linear-to-r from-primary from-80% to-primary/80"
      // The chevron says the card opens the plan (the whole card is the link).
      bottomClassName="flex items-center gap-3 py-3 pr-3 pl-4"
      top={
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Badge className="bg-on-primary/20 text-on-primary">Active plan</Badge>
            <h3 className="m-0 truncate text-lg font-extrabold tracking-tight">
              <Link to={planPath(plan.id)} className="text-inherit no-underline after:absolute after:inset-0">
                {plan.name}
              </Link>
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="relative border border-on-primary/70 text-on-primary hover:bg-on-primary/15"
          >
            Edit<span className="sr-only"> plan</span>
          </Button>
        </>
      }
      bottom={
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-col gap-0.5">
              <div className={muted}>
                {plan.split}, {plan.weeks} week{plan.weeks === 1 ? "" : "s"}
              </div>
              {dates && (
                <div className={`${muted} flex items-center gap-1.5`}>
                  <CalendarDays size={13} aria-hidden className="flex-none text-ink-3" />
                  {dates}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <ProgressBar value={plan.currentWeek} max={plan.weeks} color="var(--color-activity)" className="flex-1" />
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
