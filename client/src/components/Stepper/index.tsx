import { IconButton } from "@/components/IconButton"
import { cn } from "cn"
import { Minus, Plus } from "lucide-react"
import { useState, type KeyboardEvent } from "react"

type Props = {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  /** How far − and + move it. */
  step?: number
  /** What it counts, for screen readers: "Sets", "Default rest". */
  label: string
  /** Shows the value another way, e.g. seconds as "1:30". */
  format?: (value: number) => string
  /** changed: orange, for a value that differs from its default (a plan's custom rest). */
  tone?: "default" | "changed"
  className?: string
}

// − value + (1m): sets, the plan's weeks, rest times. A spinbutton, so arrow keys step it too. A plain number
// (no format) can also be typed: it saves as you type when it's in range, and snaps into range when you leave.
export const Stepper = ({ value, onChange, min, max, step = 1, label, format, tone, className }: Props) => {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)))
  const text = format ? format(value) : String(value)
  // What's in the box while typing; null when it just shows the value.
  const [draft, setDraft] = useState<string | null>(null)
  const spin = {
    role: "spinbutton",
    "aria-label": label,
    "aria-valuenow": value,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuetext": text,
    onKeyDown: (e: KeyboardEvent) => {
      const by = { ArrowUp: step, ArrowDown: -step }[e.key]
      if (by === undefined) return
      e.preventDefault()
      setDraft(null)
      set(value + by)
    },
  }
  const middle = "min-w-8 text-center text-base font-extrabold tabular-nums"
  return (
    <div
      className={cn(
        "inline-flex min-h-11 items-center justify-between rounded-2xl border outline-2 outline-transparent transition-[outline-color] duration-300 has-focus-visible:outline-primary",
        tone === "changed" ? "border-primary-100 bg-primary-50 text-primary-ink" : "border-line bg-surface-2",
        className,
      )}
    >
      {/* The buttons are mouse/touch shortcuts; keyboard users step the spinbutton itself. */}
      <IconButton
        label={`Less ${label.toLowerCase()}`}
        tabIndex={-1}
        disabled={value <= min}
        onClick={() => set(value - step)}
      >
        <Minus size={16} aria-hidden />
      </IconButton>
      {format ? (
        <span tabIndex={0} {...spin} className={cn(middle, "outline-none")}>
          {text}
        </span>
      ) : (
        <input
          {...spin}
          inputMode="numeric"
          enterKeyHint="done"
          maxLength={String(max).length}
          value={draft ?? text}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "")
            setDraft(digits)
            const n = Number(digits)
            if (digits && n >= min && n <= max) onChange(n)
          }}
          onBlur={() => {
            if (draft) set(Number(draft))
            setDraft(null)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur()
            spin.onKeyDown(e)
          }}
          className={cn(middle, "w-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 outline-none")}
        />
      )}
      <IconButton
        label={`More ${label.toLowerCase()}`}
        tabIndex={-1}
        disabled={value >= max}
        onClick={() => set(value + step)}
      >
        <Plus size={16} aria-hidden />
      </IconButton>
    </div>
  )
}
