import { Button } from "@/components/Button"
import { FadeScroll } from "@/components/FadeScroll"
import { targetLabel } from "@/pages/gym/plan/plan"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { daysForWeek } from "@/services/WorkoutService/plans"
import { formatRest } from "@/utils/date"
import { cn } from "cn"
import { Timer } from "lucide-react"
import { useState } from "react"
import { DoneMark } from "./PlanDays"

type Props = {
  plan: TrainingPlan
  /** Days (from 1) done this week. */
  done: Set<number>
  library: Map<string, Exercise>
}

// This week on a wide screen: the days down the left, the picked one's exercises beside them, scrolling inside
// their own area when they don't fit. Opens on the next day.
export const WeekPicker = ({ plan, done, library }: Props) => {
  const days = daysForWeek(plan, plan.currentWeek)
  const [picked, setPicked] = useState(plan.nextDay)
  // Fewer days than before (an edit): fall back to the last one.
  const selected = Math.min(picked, days.length)
  const day = days[selected - 1]

  return (
    <div className="flex flex-col gap-3">
      <h3 className="m-0 text-base font-extrabold tracking-tight">This week</h3>
      <div className="grid grid-cols-[16.5rem_minmax(0,1fr)] gap-7">
        <div role="tablist" aria-label="Days" aria-orientation="vertical" className="flex flex-col gap-1">
          {days.map((d, i) => {
            const on = i + 1 === selected
            return (
              <Button
                key={i}
                variant="plain"
                size="none"
                role="tab"
                aria-selected={on}
                onClick={() => setPicked(i + 1)}
                className={cn(
                  "min-h-11 justify-start gap-2.5 rounded-2xl px-3.5 text-left text-sm",
                  on ? "bg-primary text-on-primary" : "bg-surface-2 hover:bg-canvas",
                )}
              >
                <span className={cn("w-11 flex-none font-bold", !on && "text-ink-2")}>Day {i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-extrabold">{d.name}</span>
                {done.has(i + 1) && <DoneMark className={on ? "text-on-primary" : undefined} />}
              </Button>
            )
          })}
        </div>
        {/* As tall as the days, at least five or six exercises; the list scrolls inside, so it never grows the card. */}
        <div className="relative min-h-70">
          <FadeScroll
            // key: another day starts from the top.
            key={selected}
            label={`Day ${selected} exercises`}
            className="absolute inset-0 -mr-2 pr-2"
          >
            <ul className="m-0 list-none p-0">
              {day?.exercises.map((t) => {
                const exercise = library.get(t.exerciseId)
                return (
                  <li
                    key={t.exerciseId}
                    className="flex min-h-12 items-center gap-3 border-b border-line-soft text-sm last:border-b-0"
                  >
                    <span className="min-w-0 flex-1 truncate font-bold">{exercise?.name ?? t.exerciseId}</span>
                    <span className="flex-none text-ink-2 tabular-nums">{targetLabel(t, exercise)}</span>
                    <span className="flex w-14 flex-none items-center justify-end gap-1 text-ink-2 tabular-nums">
                      <Timer size={14} aria-hidden />
                      <span className="sr-only">rest</span>
                      {formatRest(t.restSeconds ?? plan.rest.seconds)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </FadeScroll>
        </div>
      </div>
    </div>
  )
}
