import { DateField } from "@/components/DateField"
import { fromDateKey, toDateKey } from "@/utils/date"
import { cn } from "cn"

type Props = {
  date: Date
  onSelect: (date: Date) => void
  /** Latest day you can pick, usually today. */
  max?: Date
  /** md (44px) in a page header; sm (36px, grey) next to a title in the desktop top bar. */
  size?: "md" | "sm"
  className?: string
}

// The date as a small pill ("30 Nov 2026") for the top right of a page header: tapping it opens the
// phone's date wheel, or the calendar on desktop. Pair it with useSelectedDate so the day lives in the URL.
export const DatePicker = ({ date, onSelect, max, size = "md", className }: Props) => (
  <DateField
    aria-label="Pick a day"
    value={toDateKey(date)}
    max={max && toDateKey(max)}
    onChange={(key) => onSelect(fromDateKey(key))}
    withWeekday={false}
    className={cn(
      "w-auto flex-none rounded-full px-3.5 font-bold",
      size === "sm" ? "min-h-9 gap-1.5 border-transparent bg-surface-2 px-3 text-sm" : "bg-surface",
      className,
    )}
  />
)
