import { Checkbox } from "@/components/Checkbox"
import { Button } from "@/components/Button"
import type { SplitDay } from "@/services/WorkoutService/types/Workout"
import { Dialog } from "@/components/Dialog"
import { useState } from "react"
import { dayLabel, dayTag, dayTitle } from "@/pages/gym/split/split"

type Props = {
  days: (SplitDay | null)[]
  /** The weekday being copied. */
  from: number
  onCopy: (to: number[]) => void
  onClose: () => void
  /** A flexible split lists only its days (Day 1, Day 2…): there are no rest weekdays to turn into training. */
  flexible: boolean
}

// Pick the other weekdays to copy a day's name and exercises to. A rest day becomes a training day; a
// day that already has exercises says what it loses. Mount it only while open: it opens on mount.
export const CopyDayDialog = ({ days, from, onCopy, onClose, flexible }: Props) => {
  const [to, setTo] = useState<number[]>([])

  const source = dayTitle(days, from, flexible)
  const count = days[from]!.exerciseIds.length
  return (
    // No <form>: this dialog renders inside the split form, and a nested form would submit (reload) the page.
    <Dialog
      title="Copy to other days"
      subtitle={`${source}, ${count} exercise${count === 1 ? "" : "s"}`}
      onClose={onClose}
    >
      {(close) => (
        <>
          <fieldset className="m-0 flex flex-col border-0 p-0" aria-label="Days to copy to">
            {days.map((day, i) => {
              if (i === from || (flexible && !day)) return null
              const replaced = day?.exerciseIds.length ?? 0
              return (
                <label
                  key={i}
                  className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-line-soft last:border-b-0"
                >
                  <Checkbox
                    checked={to.includes(i)}
                    onChange={() => setTo((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]))}
                  />
                  <span className="w-12 text-sm font-extrabold whitespace-nowrap">{dayTag(days, i, flexible)}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-2">{day ? dayLabel(days, i) : "Rest"}</span>
                  {to.includes(i) && replaced > 0 && (
                    <span className="flex-none text-xs font-bold text-primary-ink">
                      replaces {replaced} exercise{replaced === 1 ? "" : "s"}
                    </span>
                  )}
                </label>
              )
            })}
          </fieldset>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              disabled={to.length === 0}
              onClick={() => {
                onCopy(to)
                close()
              }}
            >
              {to.length > 1
                ? `Copy to ${to.length} days`
                : to.length === 1
                  ? `Copy to ${dayTag(days, to[0], flexible)}`
                  : "Copy"}
            </Button>
          </div>
        </>
      )}
    </Dialog>
  )
}
