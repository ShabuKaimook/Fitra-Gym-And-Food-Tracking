import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS, sessionPath } from "@/constants/routePaths"
import { useExercises, usePreviousSets } from "@/hooks/queries/useGym"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { fromDateKey, startOfToday, toDateKey, type DateKey } from "@/utils/date"
import { loadSavedSession } from "@/utils/savedSession"
import { useMemo, useState } from "react"
import { Navigate, useParams, useSearchParams } from "react-router-dom"
import { Session } from "./partials/Session"
import { freeSession, fromSaved, initSession, type SessionState } from "./utils/sessionHelper"

// Workout session (/gym/session/:date, wireframe 1g): log a workout set by set. It's the plan's next day, the one
// in ?day=3, or with ?free=1 one without the plan. No date (/gym/session, from the Log menu and Gym's header) = today.
const SessionPage = () => {
  const { date } = useParams()
  const [params] = useSearchParams()
  const key = date ? toDateKey(fromDateKey(date)) : toDateKey(startOfToday())
  const day = Number(params.get("day")) || undefined
  const free = params.has("free")
  return <OpenSession key={`${key} ${day} ${free}`} date={key} day={day} free={free} />
}

// Opens the workout already going, else the free or planned one. What it opened with stays: finishing it moves the
// plan on, which must not swap the workout on screen.
const OpenSession = ({ date, day, free }: { date: DateKey; day?: number; free: boolean }) => {
  const [saved] = useState(() => loadSavedSession<Partial<SessionState>>())
  const [opened, setOpened] = useState(() => (saved ? fromSaved(saved.session) : free ? freeSession() : null))
  const planned = usePlannedWorkout(fromDateKey(date), day)
  const exercises = useExercises()
  const ids = opened?.exercises.map((e) => e.exerciseId) ?? []
  const previous = usePreviousSets(ids)
  const library = useMemo(() => new Map((exercises.data ?? []).map((e) => [e.id, e])), [exercises.data])

  // Only one workout can be unfinished: one from another day opens instead.
  if (saved && saved.date !== date) return <Navigate to={sessionPath(saved.date)} replace />

  // isFetching: a plan just edited or moved on is still being fetched again; don't open the old one meanwhile.
  if (!opened && planned.data && !planned.isFetching && exercises.data) setOpened(initSession(planned.data, library, 0))

  if (!opened && !planned.isFetching && (planned.isError || planned.data === null)) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-4 text-center">
        <div className="flex max-w-sm flex-col gap-1">
          <h1 className="m-0 text-xl font-extrabold tracking-tight">You have no plan</h1>
          <p className="m-0 type-body text-ink-2">
            Want to create one? Then you don't have to add your exercises every time.
          </p>
        </div>
        <Button to={ROUTE_PATHS.PLAN_NEW}>Create a plan</Button>
        <Button variant="outline" to="?free=1" state={{ start: true }}>
          Not now, free workout
        </Button>
      </div>
    )
  }
  if (!opened || exercises.isPending || (ids.length > 0 && previous.isPending))
    return <Skeleton className="mx-auto h-112 w-full max-w-6xl rounded-4xl" />
  return <Session date={date} initial={opened} library={library} previous={previous.data ?? {}} />
}

export default SessionPage
