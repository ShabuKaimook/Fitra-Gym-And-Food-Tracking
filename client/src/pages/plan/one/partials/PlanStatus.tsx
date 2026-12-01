import { Badge } from "@/components/Badge"
import { Card } from "@/components/Card"
import { ProgressBar } from "@/components/ProgressBar"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { formatRest } from "@/utils/date"
import { CalendarDays } from "lucide-react"
import { formatPlanDates, planSessions, type PlanDates } from "../../plan"

const endedEarly = (p: TrainingPlan) => p.status === "finished" && p.currentWeek < p.weeks

/** Active / Up next / Done / Ended early. */
export const PlanBadge = ({ plan: p }: { plan: TrainingPlan }) =>
  p.status === "active" ? (
    <Badge tone="activity">Active</Badge>
  ) : p.status === "upcoming" ? (
    <Badge tone="primary">Up next</Badge>
  ) : endedEarly(p) ? (
    <Badge>Ended early</Badge>
  ) : (
    <Badge tone="activity">Done</Badge>
  )

/** "Mon 8 Feb – Sun 4 Apr 2027" with a calendar icon; an ended-early plan: started and ended. */
export const PlanDatesLine = ({ plan, dates }: { plan: TrainingPlan; dates: PlanDates | undefined }) =>
  dates ? (
    <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-ink-2 lg:text-sm">
      <CalendarDays size={14} aria-hidden className="flex-none text-ink-3" />
      {formatPlanDates(dates, endedEarly(plan))}
    </span>
  ) : null

type Props = { plan: TrainingPlan; dates: PlanDates | undefined }

// The plan's state in one card: how far through (Week 3 of 12 while it runs) with its progress and split,
// then workouts done, weeks left and the rest between sets. Phones: stacked, the badge and dates on top.
// PC: one row across the page, facts on the right; the badge and dates sit in the page header instead.
export const PlanStatus = ({ plan: p, dates }: Props) => {
  const early = endedEarly(p)
  const { total, done } = planSessions(p)
  const weeksLeft = p.status === "upcoming" ? p.weeks : p.status === "active" ? p.weeks - p.currentWeek : 0
  const headline =
    p.status === "active" || early
      ? `Week ${p.currentWeek}`
      : p.status === "upcoming"
        ? `${p.weeks} week${p.weeks === 1 ? "" : "s"}`
        : "Finished"
  const after =
    p.status === "active"
      ? `of ${p.weeks}`
      : early
        ? `of ${p.weeks}, then ended`
        : p.status === "upcoming"
          ? "to go"
          : ""

  return (
    <Card
      as="section"
      aria-label="Status"
      className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:gap-8 lg:p-5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-center gap-2 lg:hidden">
          <PlanBadge plan={p} />
          <span className="ml-auto min-w-0">
            <PlanDatesLine plan={p} dates={dates} />
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tracking-tight tabular-nums">{headline}</span>
          {after && <span className="text-sm text-ink-2">{after}</span>}
          <span className="ml-auto text-sm text-ink-2 max-lg:hidden">{p.split}</span>
        </div>
        {p.status !== "upcoming" && <ProgressBar value={p.currentWeek} max={p.weeks} color="var(--color-activity)" />}
        <span className="text-sm text-ink-2 lg:hidden">{p.split}</span>
      </div>

      <dl className="m-0 grid grid-cols-3 gap-2 lg:flex lg:flex-none lg:gap-0 lg:divide-x lg:divide-line-soft lg:border-l lg:border-line-soft">
        <Fact label="Workouts" value={`${done} / ${total}`} />
        <Fact label="Weeks left" value={String(weeksLeft)} />
        <Fact label="Rest" value={formatRest(p.setup?.rest.seconds ?? 90)} />
      </dl>
    </Card>
  )
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 px-3 py-2.5 lg:min-w-28 lg:rounded-none lg:bg-transparent lg:px-6 lg:py-1">
    <dt className="text-xs text-ink-2">{label}</dt>
    <dd className="m-0 text-lg font-extrabold tabular-nums lg:text-xl">{value}</dd>
  </div>
)
