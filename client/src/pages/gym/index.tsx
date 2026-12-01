import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { TopBarTitle } from "@/components/TopBarTitle"
import { useActivePlan, useLastSession, useSplits, useTemplates } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { muted } from "@/pages/home/partials/ui"
import { DatePicker } from "@/components/DatePicker"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { Plus } from "lucide-react"
import { GymLinks } from "./partials/GymLinks"
import { GymTabs } from "./partials/GymTabs"
import { PlanCard } from "./partials/PlanCard"
import { SplitsRail } from "./partials/SplitsRail"
import { TodayPlanCard } from "./partials/TodayPlanCard"

// Gym overview (wireframe 1e): today's workout, the active plan, splits, then templates and the library.
// shortcut: the buttons here (start workout, edit plan, templates…) do nothing yet; wire each to its
// screen (1g…) as those are built.
const GymPage = () => {
  const { date, today, isToday, select } = useSelectedDate()
  const workout = usePlannedWorkout(date)
  const plan = useActivePlan()
  const splits = useSplits()
  const templates = useTemplates()
  const lastSession = useLastSession(date)

  // Pick a day to see its workout. "Today" otherwise, else the weekday.
  const picker = <DatePicker date={date} max={today} onSelect={select} />
  const dayTitle = isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long" })

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <TopBarTitle>
        {/* Own row, centred: the top bar lines titles up by baseline, which leaves the pill too high. */}
        <div className="flex items-center gap-3 self-center">
          <h1 className="m-0 text-xl font-extrabold tracking-tight">Gym</h1>
          <DatePicker date={date} max={today} onSelect={select} size="sm" />
        </div>
      </TopBarTitle>

      {/* Phones only: desktop has the title in the top bar. */}
      <header className="page-header flex items-center gap-2 lg:hidden">
        <h1 className="m-0 flex-1 text-2xl leading-7.5 font-extrabold tracking-tight">Gym</h1>
        {picker}
      </header>
      <GymTabs />

      <section aria-labelledby="plan-title" className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <h2 id="plan-title" className="m-0 type-card-title font-extrabold">
            Plan
          </h2>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLANS}>
              All plans
            </Button>
            {/* With no plan, the card itself is the Start a plan call to action, so this would repeat it. */}
            {plan.data && (
              <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLAN_NEW}>
                <Plus size={15} aria-hidden />
                New plan
              </Button>
            )}
          </div>
        </div>
        {plan.isPending ? <Skeleton className="h-28 rounded-3xl" /> : <PlanCard plan={plan.data ?? null} />}
      </section>

      <section aria-labelledby="today-title" className="flex flex-col gap-2.5">
        <h2 id="today-title" className="m-0 type-card-title font-extrabold">
          {dayTitle}
        </h2>
        {workout.isPending ? (
          <Skeleton className="h-44 rounded-3xl" />
        ) : (
          <TodayPlanCard workout={workout.data ?? null} />
        )}
      </section>

      <section aria-labelledby="splits-title" className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <h2 id="splits-title" className="m-0 type-card-title font-extrabold">
            My splits
          </h2>
          {splits.data && (
            <span className={muted}>
              {splits.data.length}
              <span> saved</span>
            </span>
          )}
          <Button variant="ghost" size="sm" to={ROUTE_PATHS.SPLIT_NEW} className="ml-auto">
            <Plus size={15} aria-hidden />
            New split
          </Button>
        </div>
        {splits.isPending ? (
          <Skeleton className="h-24 rounded-2xl lg:h-26" />
        ) : (
          <SplitsRail splits={splits.data ?? []} />
        )}
      </section>

      <GymLinks templates={templates.data?.length} lastSession={lastSession.data} />
    </div>
  )
}

export default GymPage
