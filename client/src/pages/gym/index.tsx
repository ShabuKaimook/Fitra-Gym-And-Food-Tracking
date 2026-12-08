import { useActivePlan, useLastSession, useSplits, useTemplates } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { GymLinks } from "./partials/GymLinks"
import { PlanSection } from "./partials/PlanSection"
import { SplitSection } from "./partials/SplitSection"
import { TodaySection } from "./partials/TodaySection"

// Gym overview (wireframe 1e): today's workout, the active plan, splits, then templates and the library.
// shortcut: the buttons here (start workout, edit plan, templates…) do nothing yet; wire each to its
// screen (1g…) as those are built.
const GymPage = () => {
  const { date, isToday } = useSelectedDate()
  const workout = usePlannedWorkout(date)
  const plan = useActivePlan()
  const splits = useSplits()
  const templates = useTemplates()
  const lastSession = useLastSession(date)

  const dayTitle = isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long" })

  return (
    <>
      <PlanSection title="Plan" plan={plan.data} isPending={plan.isPending} allPlansLink />

      <TodaySection title={dayTitle} workout={workout.data} isPending={workout.isPending} />

      <SplitSection splits={splits.data} isPending={splits.isPending} />

      <GymLinks templates={templates.data?.length} lastSession={lastSession.data} />
    </>
  )
}

export default GymPage
