import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useExercises, usePreviousSets } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { fromDateKey, startOfToday } from "@/utils/date"
import { useMemo } from "react"
import { useParams } from "react-router-dom"
import { Session } from "./partials/Session"

// Workout session (/gym/session/:date, wireframe 1g): log the workout planned for that day, set by set.
// No date (/gym/session, from the Log menu and Gym's header) = today's workout.
const SessionPage = () => {
  const { date } = useParams()
  const day = useMemo(() => (date ? fromDateKey(date) : startOfToday()), [date])
  const workout = usePlannedWorkout(day)
  const exercises = useExercises()
  const ids = workout.data?.exercises.map((e) => e.exerciseId) ?? []
  const previous = usePreviousSets(ids)
  const library = useMemo(() => new Map((exercises.data ?? []).map((e) => [e.id, e])), [exercises.data])

  if (workout.isPending || exercises.isPending || (ids.length > 0 && previous.isPending)) {
    return <Skeleton className="mx-auto h-112 w-full max-w-6xl rounded-4xl" />
  }
  if (!workout.data || workout.data.exercises.length === 0) {
    return (
      <NotFound
        title="No workout planned"
        description="There's nothing planned for this day."
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
      />
    )
  }
  return <Session key={workout.data.date} workout={workout.data} library={library} previous={previous.data ?? {}} />
}

export default SessionPage
