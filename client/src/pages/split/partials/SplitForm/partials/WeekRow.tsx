import type { SplitDay, SplitSchedule } from "@/services/WorkoutService/types/Workout"
import { Stepper } from "@/components/Stepper"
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
    <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 flex w-full items-center p-0 text-sm font-bold text-ink-2">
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
        {!flexible && <span className="ml-auto font-medium tabular-nums">{trainingCount} days</span>}
      </legend>

      <Tabs value={schedule} onValueChange={(v) => onSchedule(v as SplitSchedule)}>
        <TabsList aria-label="Training days">
          {MODES.map((m) => (
            <TabsTrigger key={m.value} value={m.value}>
              {m.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="flexible" className="flex items-center gap-3 pt-1">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-ink">Days per week</div>
            <div className="text-xs text-ink-2">Day 1, Day 2… in order, on any days</div>
          </div>
          <Stepper
            label="Days per week"
            value={trainingCount}
            onChange={onCount}
            min={1}
            max={7}
            className="w-36 flex-none"
          />
        </TabsContent>

        <TabsContent value="fixed" className="grid grid-cols-7 gap-1">
          {days.map((day, i) => (
            <button
              key={WEEKDAYS[i]}
              type="button"
              aria-pressed={!!day}
              aria-label={`${WEEKDAYS[i]}, ${day ? dayLabel(days, i) : "rest"}`}
              onClick={() => onToggle(i)}
              className={`flex min-h-13 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 ${
                day ? "border-primary-100 bg-primary-50 text-primary-ink" : "border-dashed border-ink-3 text-ink-2"
              }`}
            >
              <b className="text-sm">{WEEKDAYS[i]}</b>
              <small className="w-full truncate text-center text-xs font-medium">
                {day ? dayLabel(days, i) : "Rest"}
              </small>
            </button>
          ))}
        </TabsContent>
      </Tabs>
    </fieldset>
  )
}
