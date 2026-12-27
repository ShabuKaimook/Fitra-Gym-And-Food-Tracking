import { useDayWorkout } from "@/hooks/queries/useDayWorkout"
import { useActivePlan, useLastSession, useTemplates } from "@/hooks/queries/useGym"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { GymLinks } from "./partials/GymLinks"
import { PlanSection } from "./partials/PlanSection"
import { WorkoutSection } from "./partials/WorkoutSection"

// Gym overview (wireframe 1e): the active plan, its next workout (or the one done), then templates and the library.
// shortcut: Templates and Exercise library do nothing yet; wire each to its screen as those are built.
const GymPage = () => {
  const { date, isToday } = useSelectedDate()
  const workout = useDayWorkout(date)
  const plan = useActivePlan()
  const templates = useTemplates()
  const lastSession = useLastSession(date)

  return (
    <>
      <PlanSection plan={plan.data} isPending={plan.isPending} />
      <WorkoutSection date={date} isToday={isToday} workout={workout} />
      <GymLinks templates={templates.data?.length} lastSession={workout.done.at(-1) ?? lastSession.data} />
    </>
  )
}

export default GymPage
