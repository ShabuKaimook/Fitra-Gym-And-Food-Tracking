import { PageHeader } from "@/components/PageHeader"
import { useActivePlan, useLastSession, useSplits, useTemplates } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { DatePicker } from "@/components/DatePicker"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { GymLinks } from "./partials/GymLinks"
import { GymTabs } from "./partials/GymTabs"
import { PlanSection } from "./partials/PlanSection"
import { SplitSection } from "./partials/SplitSection"
import { TodaySection } from "./partials/TodaySection"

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

      <TodaySection title={dayTitle} workout={workout.data} isPending={workout.isPending} />

      <SplitSection splits={splits.data} isPending={splits.isPending} />

      <GymLinks templates={templates.data?.length} lastSession={lastSession.data} />
    </div>
  )
}

export default GymPage
