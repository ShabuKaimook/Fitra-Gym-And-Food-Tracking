import { Button } from "@/components/Button"
import { Checkbox } from "@/components/Checkbox"
import { Dialog } from "@/components/Dialog"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useActivePlan, useSession, useSessions } from "@/hooks/queries/useGym"
import { dayName, daysForWeek, dayTitle, doneDays, workoutMinutes } from "@/services/WorkoutService/plans"
import { fromDateKey, type DateKey } from "@/utils/date"
import { cn } from "cn"
import { Check } from "lucide-react"
import { useState } from "react"

type DialogProps = {
  date: DateKey
  /** day: the plan's day picked (from 1); undefined = the next one. */
  onStart: (dontAskToday: boolean, day?: number) => void
  onClose: () => void
}

// Asks before a session starts, and which of the plan's days to do: the next one unless another is picked. Days done
// this week are grey but can be done again. With no plan it offers to make one. Mount only while open.
export const StartWorkoutDialog = ({ date, onStart, onClose }: DialogProps) => {
  const { data: plan, isPending } = useActivePlan()
  const { data: sessions = [] } = useSessions()
  const logged = useSession(fromDateKey(date))
  const [dontAsk, setDontAsk] = useState(false)
  const [picked, setPicked] = useState<number>()

  const days = plan ? daysForWeek(plan, plan.currentWeek) : []
  const done = plan ? doneDays(plan, sessions) : new Set<number>()
  const selected = picked ?? plan?.nextDay ?? 1
  const day = days[selected - 1]
  const subtitle = isPending
    ? "Loading your plan…"
    : plan && day
      ? `${dayTitle(selected, day.name)}, ${day.exercises.length} exercise${day.exercises.length === 1 ? "" : "s"}, about ${workoutMinutes(day, plan.rest.seconds)} min.`
      : "You have no active plan. Make one and its first workout starts here."
  // One workout is kept per day.
  const replaces = day && !logged.isPlaceholderData && logged.data?.name

  return (
    <Dialog title="Start workout?" subtitle={subtitle} onClose={onClose}>
      {(close) => (
        <>
          {days.length > 0 && (
            <div role="group" aria-label="Which day?" className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink-2" aria-hidden>
                Which day?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {days.map((_, i) => {
                  const n = i + 1
                  const on = n === selected
                  const isDone = done.has(n)
                  return (
                    <Button
                      key={n}
                      variant="plain"
                      size="none"
                      aria-pressed={on}
                      onClick={() => setPicked(n)}
                      className={cn(
                        "flex min-h-15 min-w-0 flex-col justify-center gap-0 rounded-2xl border px-1.5",
                        on
                          ? "border-primary bg-primary text-on-primary"
                          : isDone
                            ? "border-line bg-line/70 text-ink-2"
                            : "border-line bg-surface hover:bg-surface-2",
                      )}
                    >
                      <span className="w-full truncate text-center text-sm font-extrabold">{dayName(days, n)}</span>
                      <span
                        className={cn(
                          "flex items-center gap-0.5 text-xs font-bold whitespace-nowrap",
                          !on && "text-ink-2",
                        )}
                      >
                        {isDone && <Check size={13} aria-hidden />}
                        Day {n}
                        {isDone ? " done" : n === plan?.nextDay ? ", next" : ""}
                      </span>
                    </Button>
                  )
                })}
              </div>
            </div>
          )}
          {replaces && (
            <p className="m-0 rounded-2xl bg-surface-2 px-3.5 py-2.5 text-sm text-ink-2">
              You already logged {replaces} today. Finishing this one replaces it.
            </p>
          )}
          {day && (
            <Checkbox checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} className="text-sm font-bold">
              Don't ask again today
            </Checkbox>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            {plan === null ? (
              <Button to={ROUTE_PATHS.PLAN_NEW} onClick={close}>
                New plan
              </Button>
            ) : (
              <Button
                disabled={!day}
                onClick={() => {
                  close()
                  onStart(dontAsk, selected === plan?.nextDay ? undefined : selected)
                }}
              >
                Start
              </Button>
            )}
          </div>
        </>
      )}
    </Dialog>
  )
}
