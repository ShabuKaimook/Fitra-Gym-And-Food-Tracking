import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useExercises, usePreviousSets } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { fromDateKey, startOfToday, toDateKey, type DateKey } from "@/utils/date"
import { loadSavedSession } from "@/utils/savedSession"
import { useMemo, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"
import { Session } from "./partials/Session"
import { fromSaved, initSession, type SessionState } from "./utils/sessionHelper"

// Workout session (/gym/session/:date, wireframe 1g): log a workout set by set. It's the plan's next day, or the one
// in ?day=3. No date (/gym/session, from the Log menu and Gym's header) = today.
const SessionPage = () => {
  const { date } = useParams()
  const [params] = useSearchParams()
  const key = date ? toDateKey(fromDateKey(date)) : toDateKey(startOfToday())
  const day = Number(params.get("day")) || undefined
  return <OpenSession key={`${key} ${day}`} date={key} day={day} />
}

// Opens the workout already going that day, else the planned one. What it opened with stays: finishing it moves the
// plan on, which must not swap the workout on screen.
const OpenSession = ({ date, day }: { date: DateKey; day?: number }) => {
  const [opened, setOpened] = useState(() => fromSaved(loadSavedSession<Partial<SessionState>>(date)))
  const planned = usePlannedWorkout(fromDateKey(date), day)
  const exercises = useExercises()
  const ids = opened?.exercises.map((e) => e.exerciseId) ?? []
  const previous = usePreviousSets(ids)
  const library = useMemo(() => new Map((exercises.data ?? []).map((e) => [e.id, e])), [exercises.data])

  // isFetching: a plan just edited or moved on is still being fetched again; don't open the old one meanwhile.
  if (!opened && planned.data && !planned.isFetching && exercises.data) setOpened(initSession(planned.data, library, 0))

  if (!opened && !planned.isFetching && (planned.isError || planned.data === null)) {
    return (
      <NotFound
        title="No workout planned"
        description="Start a plan first, then its next workout opens here."
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
      />
    )
  }
  if (!opened || exercises.isPending || (ids.length > 0 && previous.isPending))
    return <Skeleton className="mx-auto h-112 w-full max-w-6xl rounded-4xl" />
  return <Session date={date} initial={opened} library={library} previous={previous.data ?? {}} />
}

export default SessionPage
