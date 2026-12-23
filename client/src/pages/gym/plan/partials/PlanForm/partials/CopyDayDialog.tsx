import { Button } from "@/components/Button"
import { Checkbox } from "@/components/Checkbox"
import { Dialog } from "@/components/Dialog"
import { countOf } from "@/pages/gym/plan/plan"
import { useState } from "react"
import { MAX_DAYS, type DayDraft } from "../schema"

type Props = {
  days: DayDraft[]
  /** The day being copied, 0-based. */
  from: number
  /** 0-based; the index right after the last day is a new day. */
  onCopy: (to: number[]) => void
  onClose: () => void
}

const title = (days: DayDraft[], i: number) => [`Day ${i + 1}`, days[i].name.trim()].filter(Boolean).join(" ")

// Pick the days to copy a day to: its name, exercises and their targets. A day that already has exercises says what
// it loses, and Copy asks again before replacing them. The last choice adds a new day.
// Mount it only while open: it opens on mount.
export const CopyDayDialog = ({ days, from, onCopy, onClose }: Props) => {
  const [to, setTo] = useState<number[]>([])
  // Second step: the picked days that already have exercises, shown before they're replaced.
  const [confirming, setConfirming] = useState(false)

  const count = days[from].exercises.length
  const filled = to.filter((i) => (days[i]?.exercises.length ?? 0) > 0).sort((a, b) => a - b)
  const copyLabel = to.length > 1 ? `Copy to ${to.length} days` : to.length === 1 ? `Copy to Day ${to[0] + 1}` : "Copy"

  const option = (i: number, label: string, detail: string, replaced: number) => (
    <label
      key={i}
      className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-line-soft last:border-b-0"
    >
      <Checkbox
        checked={to.includes(i)}
        onChange={() => setTo((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]))}
      />
      <span className="w-16 text-sm font-extrabold whitespace-nowrap">{label}</span>
      <span className="min-w-0 flex-1 truncate text-xs text-ink-2">{detail}</span>
      {to.includes(i) && replaced > 0 && (
        <span className="flex-none text-xs font-bold text-primary-ink">replaces {countOf(replaced, "exercise")}</span>
      )}
    </label>
  )

  return (
    // No <form>: this dialog renders inside the plan form, and a nested form would submit (reload) the page.
    <Dialog
      title={confirming ? "Replace exercises?" : "Copy to other days"}
      subtitle={
        confirming
          ? `Copying ${title(days, from)} replaces the exercises already on ${filled.length === 1 ? "this day" : "these days"}.`
          : `${title(days, from)}, ${countOf(count, "exercise")} with ${count === 1 ? "its" : "their"} sets, reps and rest`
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
                  <span className="w-12 text-sm font-extrabold whitespace-nowrap">Day {i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-2">{days[i].name}</span>
                  <span className="flex-none text-xs font-bold text-primary-ink">
                    loses {countOf(days[i].exercises.length, "exercise")}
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
              {days.map((d, i) => i !== from && option(i, `Day ${i + 1}`, d.name, d.exercises.length))}
              {days.length < MAX_DAYS && option(days.length, "New day", `Adds Day ${days.length + 1}`, 0)}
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
