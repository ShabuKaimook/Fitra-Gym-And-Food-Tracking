import { Button } from "@/components/Button"
import { ScrollRail } from "@/components/ScrollRail"
import { useSlidingPill } from "@/hooks/useSlidingPill"
import { cn } from "cn"
import { Plus } from "lucide-react"
import { motion } from "motion/react"

type Props = {
  /** Each day's name, "" = unnamed. */
  names: string[]
  /** 0-based. */
  selected: number
  onSelect: (i: number) => void
  /** Shows "+ Add day" after the last one. */
  onAdd?: () => void
  /** Layout of the outer box, e.g. a negative margin so tabs run to the card's edge. */
  className?: string
  /** Padding of the row, e.g. what that margin took, so the last tab stops short of the edge. */
  rowClassName?: string
}

const tab = "relative flex min-h-11 flex-none snap-start items-center gap-1.5 rounded-2xl border px-4"

// A tab per day of a plan, "Day 1 Upper", in a row that scrolls sideways. The selected one is solid orange, and
// the orange slides over when you pick another.
export const DayRail = ({ names, selected, onSelect, onAdd, className, rowClassName }: Props) => {
  const pill = useSlidingPill(selected)
  return (
    <ScrollRail
      role="tablist"
      label="Days"
      scrollLabel="More days"
      watch={names.length}
      current={selected}
      className={className}
      rowClassName={cn("isolate gap-2", rowClassName)}
    >
      {names.map((name, i) => (
        <Button
          key={i}
          variant="plain"
          size="none"
          role="tab"
          aria-selected={i === selected}
          onClick={() => onSelect(i)}
          className={`${tab} border-line bg-surface transition-colors duration-200 ${
            i === selected ? "text-on-primary" : "text-ink-2 hover:bg-surface-2"
          }`}
        >
          {/* Over every tab's background, under every tab's text (z-2), so it can pass between them. */}
          {i === selected && (
            <motion.span {...pill} className="absolute -inset-y-px z-1 rounded-2xl bg-primary" aria-hidden />
          )}
          <b className="relative z-2 text-sm font-extrabold whitespace-nowrap">Day {i + 1}</b>
          {name.trim() && <span className="relative z-2 max-w-28 truncate text-sm font-medium">{name}</span>}
        </Button>
      ))}
      {onAdd && (
        <Button
          variant="plain"
          size="none"
          onClick={onAdd}
          className={`${tab} border-dashed border-ink-3 text-sm font-extrabold whitespace-nowrap text-primary-ink hover:bg-primary-50`}
        >
          <Plus size={15} aria-hidden />
          Add day
        </Button>
      )}
    </ScrollRail>
  )
}
