import type { SplitDay, SplitSchedule } from "@/services/WorkoutService/types/Workout"
import { Card } from "@/components/Card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WEEKDAYS } from "@/utils/date"
import { Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useRef, useState } from "react"
import { dayLabel } from "@/pages/split/split"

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
  const [showHint, setShowHint] = useState(false)
  const lastPointer = useRef("mouse")
  // Open or not when the press began; null for a click with no press (keyboard Enter / Space).
  const openOnPress = useRef<boolean | null>(null)
  return (
    // The card wraps the fieldset: a fieldset with a border would draw its legend across it.
    <Card className="p-3 lg:p-4">
      <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
        <legend className="mb-2 flex w-full items-center p-0 text-sm font-bold text-ink-2">
          Training week
          <Tooltip
            open={showHint}
            // Radix opens it on hover and focus; a tap also focuses the button, so only a mouse may open it
            // that way. Taps toggle it in onClick. Closing (tap outside, Esc, mouse away) always goes through.
            onOpenChange={(open) => (!open || lastPointer.current === "mouse") && setShowHint(open)}
          >
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="How the training week works"
                onPointerEnter={(e) => (lastPointer.current = e.pointerType)}
                onPointerDown={(e) => {
                  lastPointer.current = e.pointerType
                  // Radix counts this press as "outside" the open tooltip and closes it before the click,
                  // so the click goes by what it was when the press began.
                  openOnPress.current = showHint
                  e.preventDefault()
                }}
                onClick={(e) => {
                  e.preventDefault()
                  setShowHint(!(openOnPress.current ?? showHint))
                  openOnPress.current = null
                }}
                className={`-my-2 ml-0.5 grid size-8 place-items-center rounded-full hover:bg-surface-2 ${showHint ? "text-primary-ink" : "text-ink-3"}`}
              >
                <Info size={15} aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {flexible
                ? "Train on any days: do Day 1, then Day 2 and so on. It starts again each week."
                : "Tap a day to make it rest, tap again to train"}
            </TooltipContent>
          </Tooltip>
          <span className="ml-auto font-medium tabular-nums">
            {trainingCount} days{flexible && " a week"}
          </span>
        </legend>

        <Tabs value={schedule} onValueChange={(v) => onSchedule(v as SplitSchedule)}>
          <TabsList aria-label="Training days">
            {MODES.map((m) => (
              <TabsTrigger key={m.value} value={m.value}>
                {m.label}
              </TabsTrigger>
            ))}
          </TabsList>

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
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${n} day${n === 1 ? "" : "s"} a week`}
                    onClick={() => onCount(n)}
                    className={`rounded-xl text-base font-extrabold tabular-nums ${on ? "bg-primary text-on-primary" : "text-ink-2"}`}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
          </TabsContent>

          {/* A circle per weekday (its first letter), soft orange when it's a training day, dashed when rest; the
              workout name underneath. Tap to switch. */}
          <TabsContent value="fixed" className="grid grid-cols-7 gap-1 pt-1">
            {days.map((day, i) => (
              <button
                key={WEEKDAYS[i]}
                type="button"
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
              </button>
            ))}
          </TabsContent>
        </Tabs>
      </fieldset>
    </Card>
  )
}
