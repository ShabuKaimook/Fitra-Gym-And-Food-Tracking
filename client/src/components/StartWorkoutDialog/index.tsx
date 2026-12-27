import { Button } from "@/components/Button"
import { Checkbox } from "@/components/Checkbox"
import { Dialog } from "@/components/Dialog"
import { TabBar, type TabItem } from "@/components/TabBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useActivePlan, useDaySessions, useSessions } from "@/hooks/queries/useGym"
import { dayName, daysForWeek, dayTitle, doneDays, workoutMinutes } from "@/services/WorkoutService/plans"
import { fromDateKey, type DateKey } from "@/utils/date"
import { cn } from "cn"
import { useState } from "react"

/** What was picked: the plan's day (from 1), "free" = a workout without the plan, undefined = the next day. */
export type StartChoice = number | "free" | undefined

type DialogProps = {
  date: DateKey
  onStart: (dontAskToday: boolean, choice: StartChoice) => void
  onClose: () => void
}

type Tab = "plan" | "free"

const TABS: TabItem<Tab>[] = [
  { value: "plan", label: "My plan" },
  { value: "free", label: "Free workout" },
]

// The list and the free tab share it, so switching tabs doesn't move the buttons.
const BODY = "h-75 max-h-[40dvh]"

// Asks before a session starts: a day of the plan (the next one unless another is picked) or a free workout. A day
// done this week is grey and asks once more. With no plan it offers to make one. Mount only while open.
export const StartWorkoutDialog = ({ date, onStart, onClose }: DialogProps) => {
  const { data: plan, isPending } = useActivePlan()
  const { data: sessions = [] } = useSessions()
  const logged = useDaySessions(fromDateKey(date))
  const [tab, setTab] = useState<Tab>("plan")
  const [dontAsk, setDontAsk] = useState(false)
  const [picked, setPicked] = useState<number>()
  /** A done day tapped: asking whether to do it again. */
  const [again, setAgain] = useState<number>()

  const days = plan ? daysForWeek(plan, plan.currentWeek) : []
  const done = plan ? doneDays(plan, sessions) : new Set<number>()
  const selected = picked ?? plan?.nextDay ?? 1
  const day = days[selected - 1]
  const earlier = logged.isPlaceholderData ? undefined : logged.data?.at(-1)?.name

  const title =
    again !== undefined
      ? `Do ${dayName(days, again)} again?`
      : plan === null
        ? "You have no plan"
        : earlier
          ? "Train again?"
          : "Start workout?"
  const subtitle =
    again !== undefined
      ? "You already did it this week. This is saved as a new session."
      : isPending
        ? "Loading your plan…"
        : plan === null
          ? "Want to create one? Then you don't have to add your exercises every time."
          : earlier
            ? `You finished ${earlier} today. This is saved as a new session.`
            : tab === "free"
              ? "Not part of your plan."
              : day &&
                `${dayTitle(selected, day.name)}, ${day.exercises.length} exercise${day.exercises.length === 1 ? "" : "s"}, about ${workoutMinutes(day, plan!.rest.seconds)} min.`

  return (
    <Dialog title={title} subtitle={subtitle} onClose={onClose}>
      {(close) => {
        const start = (choice: StartChoice) => {
          close()
          onStart(dontAsk && choice !== "free", choice)
        }
        const choiceOf = (n: number) => (n === plan?.nextDay ? undefined : n)

        if (again !== undefined)
          return (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setAgain(undefined)}>
                Cancel
              </Button>
              <Button onClick={() => start(choiceOf(again))}>Do it again</Button>
            </div>
          )

        if (plan === null)
          return (
            <div className="flex flex-col gap-2">
              <Button to={ROUTE_PATHS.PLAN_NEW} onClick={close}>
                Create a plan
              </Button>
              <Button variant="outline" onClick={() => start("free")}>
                Not now, free workout
              </Button>
            </div>
          )

        return (
          <>
            <TabBar label="What to train" items={TABS} value={tab} onValueChange={setTab} />
            {tab === "plan" ? (
              <div role="group" aria-label="Which day?" className={cn(BODY, "flex flex-col gap-2 overflow-y-auto")}>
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
                      onClick={() => (isDone ? setAgain(n) : setPicked(n))}
                      className={cn(
                        "flex min-h-13 flex-none items-center justify-between gap-2 rounded-2xl border px-3.5 text-left",
                        on
                          ? "border-primary bg-primary text-on-primary"
                          : isDone
                            ? "border-line bg-line text-ink-2"
                            : "border-line bg-surface hover:bg-surface-2",
                      )}
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-extrabold">{dayName(days, n)}</span>
                        <span className={cn("text-xs font-bold", !on && "text-ink-2")}>Day {n}</span>
                      </span>
                      <span className="flex-none text-xs font-bold">
                        {isDone ? "Done" : n === plan?.nextDay ? "Next" : ""}
                      </span>
                    </Button>
                  )
                })}
              </div>
            ) : (
              <div className={cn(BODY, "flex flex-col items-center justify-center gap-1 text-center")}>
                <p className="m-0 font-extrabold">Train without the plan</p>
                <p className="m-0 text-xs text-ink-2">Add exercises as you go. Your plan stays where it is.</p>
              </div>
            )}
            {/* Hidden, not removed, on the free tab: the dialog keeps its height. */}
            {day && (
              <Checkbox
                checked={dontAsk}
                onChange={(e) => setDontAsk(e.target.checked)}
                className={cn("text-sm font-bold", tab === "free" && "invisible")}
              >
                Don't ask again today
              </Checkbox>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button
                disabled={tab === "plan" && !day}
                onClick={() => {
                  if (tab === "free") start("free")
                  else if (done.has(selected)) setAgain(selected)
                  else start(choiceOf(selected))
                }}
              >
                Start
              </Button>
            </div>
          </>
        )
      }}
    </Dialog>
  )
}
