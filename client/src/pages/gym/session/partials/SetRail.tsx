import { Button } from "@/components/Button"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { SessionExercise } from "../session"

type Props = {
  ex: SessionExercise
  previous: PreviousSet[] | undefined
  /** This is the exercise being done, so its picked open set reads "Now". */
  active: boolean
  onPick: (set: number) => void
}

const arrow = "grid h-14 w-5 place-items-center self-start text-ink-2 hover:enabled:text-ink disabled:text-track"

/** "57.5 × 8", or "8 reps" when there's no weight. */
const show = (weight: string | number | null, reps: string | number) =>
  weight === null || weight === "" ? `${reps} reps` : `${weight} × ${reps}`

// The exercise's sets side by side, like Home's week strip: an orange ring is a logged set, the grey pill is
// the picked one. Under each ring, today's numbers then last session's. About four fit on a phone; the row
// scrolls (swipe or arrows) for more, and follows the picked set.
export const SetRail = ({ ex, previous, active, onPick }: Props) => {
  const track = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })
  const update = () => {
    const el = track.current!
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 })
  }

  // Runs once now, then whenever the row's width changes (rotating, or this layout becoming the visible one).
  const count = ex.sets.length
  useEffect(() => {
    const ro = new ResizeObserver(update)
    ro.observe(track.current!)
    return () => ro.disconnect()
  }, [count])

  // Scrolls the row itself: scrollIntoView would move the page too. Always to a set's left edge, where the row
  // snaps; anywhere else it would snap back and leave the picked set cut off.
  useLayoutEffect(() => {
    const el = track.current!
    const cells = [...el.children] as HTMLElement[]
    const left = (cell: HTMLElement) => cell.offsetLeft - cells[0].offsetLeft
    const cell = cells[ex.picked]
    const hidden = left(cell) + cell.offsetWidth - el.clientWidth
    if (left(cell) < el.scrollLeft) el.scrollLeft = left(cell)
    else if (hidden > el.scrollLeft) el.scrollLeft = left(cells.find((c) => left(c) >= hidden)!)
  }, [ex.picked, count])

  const step = (dir: number) => {
    const el = track.current!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const to = Math.max(0, Math.min(el.scrollLeft + dir * el.clientWidth, el.scrollWidth - el.clientWidth))
    el.scrollTo({ left: to, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-1">
      <div className="flex flex-col text-xs font-bold">
        <Button
          variant="plain"
          size="none"
          className={arrow}
          aria-label="Earlier sets"
          disabled={edge.start}
          onClick={() => step(-1)}
        >
          <ChevronLeft size={20} aria-hidden />
        </Button>
        {/* Name the two rows of numbers once; each set's own label says it for screen readers. */}
        <span className="leading-5" aria-hidden>
          Today
        </span>
        <span className="text-ink-2" aria-hidden>
          Last
        </span>
      </div>
      <div
        ref={track}
        role="group"
        aria-label={`${ex.name} sets`}
        onScroll={update}
        className="flex snap-x scrollbar-none overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
      >
        {ex.sets.map((set, i) => {
          const picked = i === ex.picked
          const now = picked && active && !set.done
          const p = previous?.[i]
          const last = p ? show(ex.unit && p.weight, p.reps) : "–"
          const today = set.done ? show(ex.unit && set.weight, set.reps) : null
          return (
            <Button
              key={i}
              variant="plain"
              size="none"
              aria-pressed={picked}
              aria-label={`Set ${i + 1}, ${today ? `logged ${today}` : "not logged"}, last session ${p ? last : "none"}`}
              onClick={() => onPick(i)}
              className={cn(
                "min-w-1/4 flex-none snap-start flex-col justify-start rounded-xl px-1 py-2 text-xs whitespace-nowrap tabular-nums sm:min-w-20",
                picked && "bg-line",
                now ? "text-primary-ink" : "text-ink-2",
              )}
            >
              <span
                className={cn(
                  "mb-2 grid size-10 place-items-center rounded-full border-5 bg-surface text-sm font-extrabold",
                  set.done ? "border-primary text-ink" : "border-track",
                )}
              >
                {i + 1}
              </span>
              <span className={cn("leading-5 font-extrabold", set.done && "text-ink")}>
                {today ?? (now ? "Now" : "–")}
              </span>
              <span className="text-ink-2">{last}</span>
            </Button>
          )
        })}
      </div>
      <Button
        variant="plain"
        size="none"
        className={arrow}
        aria-label="Later sets"
        disabled={edge.end}
        onClick={() => step(1)}
      >
        <ChevronRight size={20} aria-hidden />
      </Button>
    </div>
  )
}
