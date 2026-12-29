import { DatePicker } from "@/components/DatePicker"
import { NotFound } from "@/components/NotFound"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/Skeleton"
import { WeekStrip } from "@/components/WeekStrip"
import { historyPath, ROUTE_PATHS } from "@/constants/routePaths"
import { useDaySessions, useSessions } from "@/hooks/queries/useGym"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { parseDateParam } from "@/hooks/useSelectedDate"
import { fromDateKey, startOfToday, toDateKey } from "@/utils/date"
import { CalendarX2 } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import { DaySessions } from "./partials/DaySessions"
import { PastWorkouts } from "./partials/PastWorkouts"
import { Workout } from "./partials/Workout"

const emptyIcon = (
  <span className="grid size-16 place-items-center rounded-full bg-primary-50 text-primary" aria-hidden>
    <CalendarX2 size={28} />
  </span>
)

// Workout history (/gym/history/:date): the workouts done that day, set by set. No date = the last one done.
// Days are picked in the header, on the week strip (orange ring = a workout that day), or from xl in the list
// of past workouts at the right, which takes the strip's place.
const HistoryPage = () => {
  const { date: param } = useParams()
  const navigate = useNavigate()
  const wide = useMediaQuery("(min-width: 80rem)")
  const sessions = useSessions()
  const today = startOfToday()
  const latest = sessions.data?.[0]
  const date = param ? parseDateParam(param, today) : latest ? fromDateKey(latest.date) : today
  const workout = useDaySessions(sessions.data && date)
  // shortcut: no error state yet (mock data can't fail), as on the other pages.

  if (!sessions.data) return <Skeleton className="h-112 w-full rounded-4xl" />

  const select = (d: Date) => navigate(historyPath(toDateKey(d)))
  const done = new Set(sessions.data.map((s) => s.date))

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <PageHeader
        title="History"
        crumb="Gym /"
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
        mobileComponents={[<DatePicker key="date" date={date} max={today} onSelect={select} />]}
        pcComponents={[<DatePicker key="date" date={date} max={today} onSelect={select} size="sm" />]}
      />
      {/* Not just hidden from xl: it measures its own width, which is 0 while hidden. */}
      {!wide && (
        <WeekStrip date={date} today={today} onSelect={select} progressOf={(d) => (done.has(toDateKey(d)) ? 1 : 0)} />
      )}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {!latest ? (
            <NotFound
              icon={emptyIcon}
              title="No workouts yet"
              description="Finish a workout and it shows up here."
              backTo={ROUTE_PATHS.GYM}
              backLabel="Back to Gym"
            />
          ) : workout.data === undefined ? (
            <Skeleton className="h-112 w-full rounded-3xl" />
          ) : workout.data.length === 0 ? (
            <NotFound
              icon={emptyIcon}
              title="No workout on this day"
              description="Pick another day, or open your last workout."
              backTo={historyPath(latest.date)}
              backLabel="See last workout"
            />
          ) : workout.data.length === 1 ? (
            <Workout workout={workout.data[0]} />
          ) : (
            <DaySessions key={toDateKey(date)} workouts={workout.data} />
          )}
        </div>
        {latest && (
          <div className="max-xl:hidden">
            <PastWorkouts sessions={sessions.data} selected={toDateKey(date)} today={today} />
          </div>
        )}
      </div>
    </div>
  )
}

export default HistoryPage
