import { Button } from "@/components/Button"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"

type Props = {
  /** The row's role and name, e.g. role "list" / "tablist" with label "Days". */
  role: string
  label: string
  /** Names the arrow: "More days". */
  scrollLabel: string
  /** Re-measure when this changes (the items), since the row may start or stop overflowing. */
  watch?: unknown
  /** The item to keep in view (0-based): the row scrolls to it when it changes. */
  current?: number
  /** For small items an arrow would cover: an arrow either side of the row instead of one over its end. */
  beside?: {
    /** Names the arrow back: "Earlier sets". */
    backLabel: string
    /** Under that arrow, e.g. what each line of the items is. */
    under?: ReactNode
  }
  /** Layout of the outer box, e.g. a negative margin so items bleed to the screen edge. */
  className?: string
  /** Gap and padding of the row itself. */
  rowClassName?: string
  children: ReactNode
}

const sideArrow = "grid h-14 w-5 place-items-center self-start text-ink-2 hover:enabled:text-ink disabled:text-track"

// A row that scrolls sideways (wireframes 1e, 1f). While there is more to the right, the last visible item
// fades out and an arrow scrolls to the next item; both go once the end is reached or everything fits.
// With `beside`, nothing fades: an arrow each side pages back and on, both gone when everything fits.
export const ScrollRail = ({
  role,
  label,
  scrollLabel,
  watch,
  current,
  beside,
  className,
  rowClassName,
  children,
}: Props) => {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const update = () => {
    const el = ref.current
    if (el) setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }
  // While it scrolls, only once it stops: in Safari a re-render mid-scroll (hiding the arrow at the end)
  // halts a smooth scroll wherever it is, even past the end, and the next swipe then springs back there.
  const onScroll = () => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(update, 120)
  }
  // Runs once now, then whenever the row's width changes: a wider screen can fit every item, and a row in a
  // layout that was hidden only gets its width when shown.
  useEffect(() => {
    const ro = new ResizeObserver(update)
    ro.observe(ref.current!)
    return () => {
      ro.disconnect()
      clearTimeout(settleTimer.current)
    }
  }, [watch])

  // Scrolls the row itself: scrollIntoView would move the page too. Always to an item's left edge, where the
  // row snaps; anywhere else it would snap back and leave the current item cut off.
  useLayoutEffect(() => {
    const el = ref.current!
    const items = [...el.children] as HTMLElement[]
    const item = current === undefined ? undefined : items[current]
    if (!item) return
    const left = (x: HTMLElement) => x.offsetLeft - items[0].offsetLeft
    const room = el.clientWidth - parseFloat(getComputedStyle(el).paddingRight)
    const hidden = left(item) + item.offsetWidth - room
    if (left(item) < el.scrollLeft) el.scrollLeft = left(item)
    else if (hidden > el.scrollLeft) el.scrollLeft = left(items.find((x) => left(x) >= hidden) ?? item)
  }, [current, watch])

  // On: brings the first item that's cut off to the start. Back: a row's width, to the first item that fits.
  // Never past the end: Safari doesn't clamp a smooth scrollBy on a snapping row, so "80% of the width" used
  // to overshoot into empty space.
  const scroll = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const row = el.getBoundingClientRect()
    const next = [...el.children].find((c) => {
      const r = c.getBoundingClientRect()
      return dir === 1 ? r.right > row.right + 1 : r.left >= row.left - row.width - 1
    })
    const max = el.scrollWidth - el.clientWidth
    const to = next ? el.scrollLeft + next.getBoundingClientRect().left - row.left : max
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ left: Math.min(Math.max(0, to), max), behavior: still ? "auto" : "smooth" })
  }

  const row = (look?: string) => (
    <div
      ref={ref}
      role={role}
      aria-label={label}
      onScroll={onScroll}
      className={cn(
        "flex snap-x snap-mandatory scrollbar-none overflow-x-auto [&::-webkit-scrollbar]:hidden",
        look,
        rowClassName,
      )}
    >
      {children}
    </div>
  )

  if (beside) {
    const arrow = (dir: 1 | -1) => (
      <Button
        variant="plain"
        size="none"
        aria-label={dir === 1 ? scrollLabel : beside.backLabel}
        disabled={dir === 1 ? edge.end : edge.start}
        onClick={() => scroll(dir)}
        className={cn(sideArrow, edge.start && edge.end && "invisible")}
      >
        {dir === 1 ? <ChevronRight size={20} aria-hidden /> : <ChevronLeft size={20} aria-hidden />}
      </Button>
    )
    return (
      <div className={cn("flex gap-1", className)}>
        <div className="flex w-9 flex-none flex-col">
          {arrow(-1)}
          {beside.under}
        </div>
        {row("min-w-0 flex-auto")}
        {/* As wide as the left side, which puts the items in the middle, until they need the room. */}
        <div className="flex w-9 min-w-5 shrink-[9999] justify-end">{arrow(1)}</div>
      </div>
    )
  }

  return (
    // overflow-x-clip: with the mobile bleed (a negative margin into the page padding), the scrolling row's
    // content otherwise counted toward the page width, so phones laid the page out wider and zoomed out.
    <div className={cn("relative overflow-x-clip", className)}>
      {row(edge.end ? undefined : "mask-r-from-75%")}
      {/* Always in the DOM (faded out at the end): adding or removing it changes the layout. */}
      <Button
        variant="plain"
        size="none"
        aria-label={scrollLabel}
        aria-hidden={edge.end || undefined}
        tabIndex={edge.end ? -1 : undefined}
        onClick={() => scroll(1)}
        className={cn(
          "absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink-2 shadow-control transition-opacity duration-150 hover:text-ink",
          edge.end && "pointer-events-none opacity-0",
        )}
      >
        <ChevronRight size={18} aria-hidden />
      </Button>
    </div>
  )
}
