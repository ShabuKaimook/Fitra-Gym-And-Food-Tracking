import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { PageHeader } from "@/components/PageHeader"
import { useActivePlan, useLastSession, useSplits, useTemplates } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { muted } from "@/pages/home/partials/ui"
import { DatePicker } from "@/components/DatePicker"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { Plus } from "lucide-react"
import { GymLinks } from "./partials/GymLinks"
import { GymTabs } from "./partials/GymTabs"
import { PlanSection } from "./partials/PlanSection"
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
  const picker = <DatePicker date={date} max={today} onSelect={select} size="sm" />
  const dayTitle = isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long" })

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        title="Gym"
        mobileComponents={[picker]}
        tabletComponents={[picker]}
        pcComponents={[<DatePicker key="date" date={date} max={today} onSelect={select} />]}
      />
      <GymTabs />

      <PlanSection title="Plan" plan={plan.data} isPending={plan.isPending} allPlansLink />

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
