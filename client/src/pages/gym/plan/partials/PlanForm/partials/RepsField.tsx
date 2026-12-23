import { Button } from "@/components/Button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { repRange } from "@/services/WorkoutService/plans"
import { cn } from "cn"
import { Check, ChevronDown } from "lucide-react"
import { useState } from "react"

type Props = {
  /** Whose reps, for screen readers: "Bench press". */
  name: string
  min: number
  max: number
  onChange: (min: number, max: number) => void
}

// The usual rep ranges, one tap each; Custom takes anything else.
const RANGES = [
  [3, 5],
  [6, 8],
  [8, 12],
  [12, 15],
  [15, 20],
] as const

const box =
  "h-11 w-13 rounded-2xl border bg-surface-2 p-0 text-center text-base font-extrabold tabular-nums focus-fade outline-offset-0"

// The rep range as one field, "8–12". It opens a list of the usual ranges with two boxes under it for any other.
// Custom numbers count as soon as they make a range; one left half typed is dropped when it closes.
export const RepsField = ({ name, min, max, onChange }: Props) => {
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState({ min: "", max: "" })
  const backwards = custom.max !== "" && Number(custom.min) > Number(custom.max)

  const toggle = (next: boolean) => {
    if (next) setCustom({ min: String(min), max: String(max) })
    setOpen(next)
  }
  const type = (change: Partial<typeof custom>) => {
    const next = { ...custom, ...change }
    setCustom(next)
    const [lo, hi] = [Number(next.min), Number(next.max)]
    if (lo > 0 && hi >= lo) onChange(lo, hi)
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <PopoverTrigger asChild>
        <Button
          variant="plain"
          size="none"
          aria-label={`${name} reps, ${repRange(min, max)}`}
          className={cn(
            "relative min-h-11 w-full rounded-2xl border bg-surface-2 text-base font-extrabold tabular-nums",
            open ? "border-primary bg-surface inset-ring inset-ring-primary" : "border-line",
          )}
        >
          {repRange(min, max)}
          <ChevronDown
            size={16}
            aria-hidden
            className={cn("absolute right-3 text-ink-2 transition-transform", open && "rotate-180")}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label={`${name} reps`}>
        {RANGES.map(([lo, hi]) => {
          const on = lo === min && hi === max
          return (
            <Button
              key={lo}
              variant="plain"
              size="none"
              aria-pressed={on}
              onClick={() => {
                onChange(lo, hi)
                setOpen(false)
              }}
              className={cn(
                "flex min-h-11 w-full justify-between rounded-xl px-3 text-base font-extrabold tabular-nums",
                on ? "bg-primary-50 text-primary-ink" : "hover:bg-surface-2",
              )}
            >
              {repRange(lo, hi)}
              {on && <Check size={17} aria-hidden className="text-primary" />}
            </Button>
          )
        })}
        <div className="mt-1.5 flex items-center gap-2 border-t border-line-soft pt-2.5 pr-1 pb-1 pl-3">
          <span className="flex-1 text-sm font-bold text-ink-2">Custom</span>
          {(["min", "max"] as const).map((end) => (
            <span key={end} className="contents">
              {end === "max" && <span className="text-sm text-ink-2">to</span>}
              <input
                className={cn(box, backwards ? "border-danger" : "border-line")}
                aria-label={end === "min" ? "Lowest reps" : "Highest reps"}
                aria-invalid={backwards || undefined}
                inputMode="numeric"
                enterKeyHint="done"
                maxLength={3}
                value={custom[end]}
                onFocus={(e) => e.target.select()}
                onChange={(e) => type({ [end]: e.target.value.replace(/\D/g, "") })}
                onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
              />
            </span>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
