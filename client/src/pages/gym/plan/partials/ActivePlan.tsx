import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { ProgressBar } from "@/components/ProgressBar"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { TwoToneCard } from "@/components/TwoToneCard"
import { daysForWeek } from "@/services/WorkoutService/plans"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { formatRest } from "@/utils/date"
import { CalendarDays, Play } from "lucide-react"
import { daysAWeek, formatPlanDates, planSessions } from "../plan"
import { PlanDays } from "./PlanDays"
import { PlanMenu } from "./PlanMenu"
import { WeekPicker } from "./WeekPicker"

type Props = {
  plan: TrainingPlan
  /** Days (from 1) done this week. */
  done: Set<number>
  library: Map<string, Exercise>
  onShare: () => void
  onEnd: () => void
}

// The plan being followed, all in one card: its name and ⋯ on orange, how far along it is, then this week's days.
// Wide screens put Start beside the progress and show a day's exercises next to the days; phones put Start last.
export const ActivePlan = ({ plan, done, library, onShare, onEnd }: Props) => {
  const startWorkout = useStartWorkout()
  const days = daysForWeek(plan, plan.currentWeek)
  const count = planSessions(plan)
  const start = (className: string) => (
    <Button className={className} onClick={() => startWorkout()}>
      <Play size={15} aria-hidden />
      Start next workout
    </Button>
  )
  return (
    <TwoToneCard
      as="article"
      aria-label={plan.name}
      // The card's line is drawn inside it, under the orange, so the orange has no pale edge.
      className="border-0 inset-ring inset-ring-line"
      topClassName="flex items-start gap-1 py-3.5 pr-2 pl-4 lg:pl-5"
      bottomClassName="flex flex-col gap-3.5 bg-transparent p-4 lg:gap-4.5 lg:px-5 lg:pt-4.5 lg:pb-5"
      top={
        <>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Badge className="bg-on-primary/20 text-on-primary">Active plan</Badge>
            <h3 className="m-0 truncate text-lg font-extrabold tracking-tight">{plan.name}</h3>
          </div>
          <PlanMenu
            plan={plan}
            onShare={onShare}
            onEnd={onEnd}
            className="-mt-1 text-on-primary hover:bg-on-primary/20 data-open:bg-on-primary/20"
          />
        </>
      }
      bottom={
        <>
          <div className="flex items-center gap-8">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight tabular-nums">Week {plan.currentWeek}</span>
                <span className="flex-1 text-sm text-ink-2 tabular-nums">of {plan.weeks}</span>
                <span className="text-xs font-semibold text-ink-2 tabular-nums">
                  {count.done} of {count.total} workouts
                </span>
              </div>
              <ProgressBar value={count.done} max={count.total} color="var(--color-activity)" />
              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-2 tabular-nums">
                <CalendarDays size={14} aria-hidden className="flex-none text-ink-3" />
                <span>
                  {formatPlanDates(plan)}
                  <span className="max-lg:hidden">
                    , {daysAWeek(days.length)}, rest {formatRest(plan.rest.seconds)}
                  </span>
                </span>
              </span>
            </div>
            {start("max-lg:hidden")}
          </div>
          <div className="border-t border-line-soft pt-3.5 lg:pt-4">
            <div className="lg:hidden">
              <PlanDays title="This week" days={days} done={done} library={library} />
            </div>
            <div className="max-lg:hidden">
              <WeekPicker plan={plan} done={done} library={library} />
            </div>
          </div>
          {start("lg:hidden")}
        </>
      }
    />
  )
}
