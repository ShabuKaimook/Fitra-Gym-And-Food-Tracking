import { Button } from "@/components/Button"
import type { SplitDay, SplitSchedule } from "@/services/WorkoutService/types/Workout"
import { Card } from "@/components/Card"
import { InfoTip } from "@/components/InfoTip"
import { TabBar } from "@/components/TabBar"
import { TabsContent } from "@/components/ui/tabs"
import { WEEKDAYS } from "@/utils/date"
import { dayLabel } from "@/pages/gym/split/split"

type Props = {
  days: (SplitDay | null)[]
  schedule: SplitSchedule
  onSchedule: (schedule: SplitSchedule) => void
  onToggle: (i: number) => void
  onCount: (n: number) => void
}

const MODES: { value: SplitSchedule; label: string }[] = [
  { value: "fixed", label: "Set days" },
  { value: "flexible", label: "Any days" },
]

// How the week works, as two tabs (shadcn Tabs). Set days: Mon … Sun, tapping a day switches it between training
// and rest. Any days: just how many a week, done in order (Day 1, Day 2…) whenever suits. The ⓘ next to the
// label explains the one picked.
export const WeekRow = ({ days, schedule, onSchedule, onToggle, onCount }: Props) => {
  const flexible = schedule === "flexible"
  const trainingCount = days.filter(Boolean).length
  return (
    // The card wraps the fieldset: a fieldset with a border would draw its legend across it.
    <Card className="p-3 lg:p-4">
      <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
        <legend className="mb-2 flex w-full items-center p-0 text-sm font-bold text-ink-2">
          Training week
          <InfoTip label="How the training week works">
            {flexible
              ? "Train on any days: do Day 1, then Day 2 and so on. It starts again each week."
              : "Tap a day to make it rest, tap again to train"}
          </InfoTip>
          <span className="ml-auto font-medium tabular-nums">
            {trainingCount} days{flexible && " a week"}
          </span>
        </legend>

        <TabBar label="Training days" items={MODES} value={schedule} onValueChange={onSchedule}>
          {/* One bar of 1–7: how many days a week. Same height as the weekday tiles, so switching doesn't jump. */}
          <TabsContent value="flexible" className="pt-1">
            <div
              role="radiogroup"
              aria-label="Days per week"
              className="grid h-15 grid-cols-7 rounded-2xl border border-line bg-surface p-1"
            >
              {WEEKDAYS.map((_, i) => {
                const n = i + 1
                const on = n === trainingCount
                return (
                  <Button
                    key={n}
                    variant="plain"
                    size="none"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${n} day${n === 1 ? "" : "s"} a week`}
                    onClick={() => onCount(n)}
                    className={`rounded-xl text-base font-extrabold tabular-nums ${on ? "bg-primary text-on-primary" : "text-ink-2"}`}
                  >
                    {n}
                  </Button>
                )
              })}
            </div>
          </TabsContent>

          {/* A circle per weekday (its first letter), soft orange when it's a training day, dashed when rest; the
              workout name underneath. Tap to switch. */}
          <TabsContent value="fixed" className="grid grid-cols-7 gap-1 pt-1">
            {days.map((day, i) => (
              <Button
                key={WEEKDAYS[i]}
                variant="plain"
                size="none"
                aria-pressed={!!day}
                aria-label={`${WEEKDAYS[i]}, ${day ? dayLabel(days, i) : "rest"}`}
                onClick={() => onToggle(i)}
                className="flex min-w-0 cursor-pointer flex-col items-center gap-1"
              >
                <span
                  aria-hidden
                  className={`grid size-10 place-items-center rounded-full border-[1.5px] text-[15px] font-extrabold ${
                    day ? "border-primary-100 bg-primary-50 text-primary-ink" : "border-dashed border-ink-3 text-ink-2"
                  }`}
                >
                  {WEEKDAYS[i][0]}
                </span>
                <small
                  aria-hidden
                  className={`w-full truncate text-center text-xs font-semibold ${day ? "text-primary-ink" : "text-ink-3"}`}
                >
                  {day ? dayLabel(days, i) : "Rest"}
                </small>
              </Button>
            ))}
          </TabsContent>
        </TabBar>
      </fieldset>
    </Card>
  )
}
