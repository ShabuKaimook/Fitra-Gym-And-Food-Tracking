import { inputBase } from "@/components/Form"
import { fromDateKey, type DateKey } from "@/utils/date"
import { cn } from "cn"
import { CalendarDays } from "lucide-react"

type Props = {
  value: DateKey
  onChange: (value: DateKey) => void
  /** Names it for screen readers when it isn't inside a <label> (Field). */
  "aria-label"?: string
  min?: DateKey
  max?: DateKey
  /** "Mon 30 Nov 2026" (default) or "30 Nov 2026", when the weekday shows elsewhere. */
  withWeekday?: boolean
  className?: string
}

const show = (key: DateKey, withWeekday: boolean) =>
  fromDateKey(key)
    .toLocaleDateString("en-GB", {
      weekday: withWeekday ? "short" : undefined,
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(",", "")

// Date picker that looks like the other inputs on every browser: "Mon 30 Nov 2026" with a calendar icon,
// full width. Native date inputs size and format themselves (iPhone shrinks it to the text and, in Thai,
// writes "30 Nov BE 2569"), so the real <input type="date"> sits invisible on top: tapping it still opens
// the phone's own date wheel, and desktop opens its calendar (showPicker).
export const DateField = ({ value, onChange, withWeekday = true, className, ...props }: Props) => (
  <span
    className={cn(
      inputBase,
      "relative flex items-center gap-2 text-base outline-2 outline-transparent transition-[outline-color] duration-300 has-focus-visible:outline-primary",
      className,
    )}
  >
    <CalendarDays size={16} aria-hidden className="flex-none text-ink-3" />
    <span className="truncate">{show(value, withWeekday)}</span>
    <input
      type="date"
      {...props}
      value={value}
      required
      // Clearing it (iOS has a Reset button) would leave no date: keep the last one.
      onChange={(e) => e.target.value && onChange(e.target.value)}
      onClick={(e) => e.currentTarget.showPicker?.()}
      className="absolute inset-0 block size-full cursor-pointer text-base opacity-0"
    />
  </span>
)
