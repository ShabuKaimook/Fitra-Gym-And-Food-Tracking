import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { historyPath } from "@/constants/routePaths"
import type { WorkoutSession } from "@/services/WorkoutService/types/Workout"
import { formatTime, fromDateKey, type DateKey } from "@/utils/date"
import { cn } from "cn"
import { fullNumber, groupByWeek, sessionsNear } from "../utils/historyHelper"

type Props = {
  /** Newest first. */
  sessions: WorkoutSession[]
  /** The day on screen. */
  selected: DateKey
  today: Date
}

// Past workouts by week, at the right from xl: the latest ten, or the ten around an older day picked on the
// calendar. Picking one opens that day.
export const PastWorkouts = ({ sessions, selected, today }: Props) => (
  <Card as="nav" aria-label="Past workouts" className="flex flex-col p-3">
    {groupByWeek(sessionsNear(sessions, selected), today).map((week) => (
      <section key={week.label} aria-label={week.label} className="not-first:mt-3.5">
        <h2 className="m-0 px-2 pt-1 pb-1.5 text-xs font-bold text-ink-2">{week.label}</h2>
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {week.sessions.map((s) => {
            const day = fromDateKey(s.date)
            const on = s.date === selected
            const muted = cn("text-xs font-semibold", on ? "text-primary-ink" : "text-ink-2")
            return (
              <li key={s.id} className="grid">
                <Button
                  variant="plain"
                  size="none"
                  to={historyPath(s.date)}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "min-h-13 justify-start gap-3 rounded-xl p-2 text-left tabular-nums",
                    on ? "bg-primary-50 text-primary-ink" : "hover:bg-surface-2",
                  )}
                >
                  <span className="flex w-8 flex-none flex-col items-center">
                    <span className="text-base leading-5 font-extrabold">{day.getDate()}</span>
                    <span className={muted}>{day.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-extrabold">{s.name}</span>
                    <span className={cn(muted, "truncate")}>
                      {/* Two on one day: told apart by when they started. */}
                      {sessions.some((o) => o.date === s.date && o.id !== s.id)
                        ? formatTime(s.startedAt)
                        : `${fullNumber(s.volume)} volume`}
                      , {fullNumber(s.minutes)} min
                    </span>
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
      </section>
    ))}
  </Card>
)
