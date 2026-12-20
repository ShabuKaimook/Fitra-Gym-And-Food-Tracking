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
// day that already has exercises says what it loses, and Copy asks again before replacing them.
// Mount it only while open: it opens on mount.
export const CopyDayDialog = ({ days, from, onCopy, onClose, flexible }: Props) => {
  const [to, setTo] = useState<number[]>([])
  // Second step: the picked days that already have exercises, shown before they're replaced.
  const [confirming, setConfirming] = useState(false)

  const source = dayTitle(days, from, flexible)
  const count = days[from]!.exerciseIds.length
  const plural = (n: number) => `${n} exercise${n === 1 ? "" : "s"}`
  const filled = to.filter((i) => (days[i]?.exerciseIds.length ?? 0) > 0).sort((a, b) => a - b)
  const copyLabel =
    to.length > 1 ? `Copy to ${to.length} days` : to.length === 1 ? `Copy to ${dayTag(days, to[0], flexible)}` : "Copy"

  return (
    // No <form>: this dialog renders inside the split form, and a nested form would submit (reload) the page.
    <Dialog
      title={confirming ? "Replace exercises?" : "Copy to other days"}
      subtitle={
        confirming
          ? `Copying ${source} replaces the exercises already on ${filled.length === 1 ? "this day" : "these days"}.`
          : `${source}, ${plural(count)}`
      }
      onClose={onClose}
    >
      {(close) => {
        const copy = () => {
          onCopy(to)
          close()
        }
        return confirming ? (
          <>
            <ul className="m-0 flex list-none flex-col p-0" aria-label="Days that lose their exercises">
              {filled.map((i) => (
                <li key={i} className="flex min-h-12 items-center gap-3 border-b border-line-soft last:border-b-0">
                  <span className="w-12 text-sm font-extrabold whitespace-nowrap">{dayTag(days, i, flexible)}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-2">{dayLabel(days, i)}</span>
                  <span className="flex-none text-xs font-bold text-primary-ink">
                    loses {plural(days[i]!.exerciseIds.length)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setConfirming(false)}>
                Back
              </Button>
              <Button onClick={copy}>Replace</Button>
            </div>
          </>
        ) : (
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
                    <span className="min-w-0 flex-1 truncate text-xs text-ink-2">
                      {day ? dayLabel(days, i) : "Rest"}
                    </span>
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
              <Button disabled={to.length === 0} onClick={() => (filled.length > 0 ? setConfirming(true) : copy())}>
                {copyLabel}
              </Button>
            </div>
          </>
        )
      }}
    </Dialog>
  )
}
