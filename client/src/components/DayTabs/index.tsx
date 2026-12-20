import { Button } from "@/components/Button"
import { ScrollRail } from "@/components/ScrollRail"
import { dayName, dayTag } from "@/pages/gym/split/split"
import type { SplitDay } from "@/services/WorkoutService/types/Workout"

type Props = {
  /** Mon … Sun; null = rest, which gets no tab. */
  days: (SplitDay | null)[]
  selected: number
  onSelect: (i: number) => void
  /** A flexible split: "Day 1 Upper" instead of "Mon Upper". */
  flexible?: boolean
}

// A tab per training day, "Mon Upper" (or "Day 1 Upper" on a flexible split), in a row that scrolls sideways: the split builder (1f) and the
// plan's exercise targets (1m). The selected one is solid orange.
export const DayTabs = ({ days, selected, onSelect, flexible = false }: Props) => (
  <ScrollRail role="tablist" label="Training days" scrollLabel="More days" watch={days} rowClassName="gap-2">
    {days.map((d, i) =>
      d ? (
        <Button
          key={i}
          variant="plain"
          size="none"
          role="tab"
          aria-selected={i === selected}
          onClick={() => onSelect(i)}
          className={`flex min-h-11 flex-none snap-start items-baseline gap-1.5 rounded-2xl border px-4 py-2.5 ${
            i === selected
              ? "border-primary bg-primary text-on-primary"
              : "border-line bg-surface text-ink-2 hover:bg-surface-2"
          }`}
        >
          <b className="text-sm font-extrabold whitespace-nowrap">{dayTag(days, i, flexible)}</b>
          {dayName(days, i, flexible) && (
            <span className="max-w-28 truncate text-sm font-medium">{dayName(days, i, flexible)}</span>
          )}
        </Button>
      ) : null,
    )}
  </ScrollRail>
)
