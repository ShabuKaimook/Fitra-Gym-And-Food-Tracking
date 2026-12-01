import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { IconButton } from "@/components/IconButton"
import { ListItem } from "@/components/ListItem"
import { Skeleton } from "@/components/Skeleton"
import { TopBarTitle } from "@/components/TopBarTitle"
import { PaginatedCard } from "@/components/PaginatedCard"
import { planPath, ROUTE_PATHS } from "@/constants/routePaths"
import { usePlans } from "@/hooks/queries/useGym"
import { pageInfo, paginate, usePagination } from "@/hooks/usePagination"
import { GymTabs } from "@/pages/gym/partials/GymTabs"
import { PlanCard } from "@/pages/gym/partials/PlanCard"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { startOfToday } from "@/utils/date"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { Link } from "react-router-dom"
import { formatPlanDates, planDates } from "./plan"

// All plans (wireframe 1q): the active plan, the ones waiting to start (in start order) and finished ones.
// Same order on every screen; desktop puts Up next and Finished side by side.
// shortcut: rows don't open anything yet; link each to the One plan page (1r) once it's built.
const PlansPage = () => {
  const plans = usePlans()
  const all = plans.data ?? []
  const active = all.find((p) => p.status === "active") ?? null
  const upcoming = all.filter((p) => p.status === "upcoming")
  const finished = all.filter((p) => p.status === "finished")
  const dates = planDates(all, startOfToday())
  const shown = (p: TrainingPlan, endedEarly = false) => {
    const d = dates.get(p.id)
    return d && formatPlanDates(d, endedEarly)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <TopBarTitle>
        <span className="text-sm text-ink-2">Gym /</span>
        <h1 className="m-0 text-xl font-extrabold tracking-tight">Plans</h1>
      </TopBarTitle>

      <header className="page-header flex items-center gap-1 lg:hidden">
        <IconButton label="Back" size="xl" to={ROUTE_PATHS.GYM} className="-ml-2.5">
          <ChevronLeft size={22} aria-hidden />
        </IconButton>
        <h1 className="m-0 flex-1 text-2xl leading-7.5 font-extrabold tracking-tight">Plans</h1>
      </header>
      <GymTabs />

      {/* New plan on the Active line, like Gym's Plan section. */}
      <Section
        title="Active"
        action={
          <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLAN_NEW} className="ml-auto">
            <Plus size={15} aria-hidden />
            New plan
          </Button>
        }
      >
        {plans.isPending ? (
          <Skeleton className="h-28 rounded-3xl" />
        ) : (
          <PlanCard plan={active} dates={active ? shown(active) : undefined} />
        )}
      </Section>

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-4">
        <Section title="Up next" count={plans.isPending ? undefined : upcoming.length}>
          {plans.isPending ? (
            <Skeleton className="h-36 rounded-3xl" />
          ) : (
            <PlanList
              label="Up next"
              rows={upcoming}
              empty="Nothing waiting. A new plan waits here when one is already running."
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
                      <span className="block truncate text-primary-ink">{shown(p)}</span>
                    </>
                  }
                />
              )}
            />
          )}
        </Section>

        <Section title="Finished" count={plans.isPending ? undefined : finished.length}>
          {plans.isPending ? (
            <Skeleton className="h-36 rounded-3xl" />
          ) : (
            <PlanList
              label="Finished"
              rows={finished}
              empty="No finished plans yet."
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
                        {shown(p, early) && <span className="block truncate">{shown(p, early)}</span>}
                      </>
                    }
                  />
                )
              }}
            />
          )}
        </Section>
      </div>
    </div>
  )
}

const Section = ({
  title,
  count,
  action,
  children,
}: {
  title: string
  count?: number
  /** On the right of the title line, e.g. New plan. */
  action?: ReactNode
  children: ReactNode
}) => (
  <section aria-label={title} className="flex flex-col gap-2.5">
    <div className="flex min-h-9 items-center gap-2">
      <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
      {count !== undefined && <span className="text-xs text-ink-2 tabular-nums">{count}</span>}
      {action}
    </div>
    {children}
  </section>
)

// A list row that opens the plan: the <li> holds the divider, the link fills it.
const RowLink = ({ className, children, ...props }: ComponentProps<typeof Link>) => (
  <li className="border-b border-line-soft last:border-b-0">
    <Link
      {...props}
      className={`${className ?? ""} -mx-2 rounded-xl px-2 text-inherit no-underline hover:bg-surface-2`}
    >
      {children}
      <ChevronRight size={18} aria-hidden className="flex-none text-ink-3" />
    </Link>
  </li>
)

type PlanListProps = {
  label: string
  rows: TrainingPlan[]
  empty: string
  /** One row; i counts across pages (the 6th plan is 6 on page 2). */
  row: (plan: TrainingPlan, i: number) => ReactNode
}

// Rows in one card, 5 a page with ‹ 1 / 2 › under them (PaginatedCard), or a quiet line when there are none.
const PlanList = ({ label, rows, empty, row }: PlanListProps) => {
  const { pagination, onPaginationChange } = usePagination({ pageSize: 5 })
  if (rows.length === 0)
    return (
      <p className="m-0 rounded-3xl border border-dashed border-ink-3 bg-surface-2 px-4 py-5 text-sm text-ink-2">
        {empty}
      </p>
    )
  const first = pageInfo(rows.length, pagination).pageIndex * pagination.pageSize
  return (
    <PaginatedCard pagination={pagination} onPaginationChange={onPaginationChange} total={rows.length} label={label}>
      <ul className="m-0 list-none p-0">{paginate(rows, pagination).map((p, i) => row(p, first + i))}</ul>
    </PaginatedCard>
  )
}

export default PlansPage
