import { Button } from "@/components/Button"
import { ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

type Props = {
  /** The row's role and name, e.g. role "list" / "tablist" with label "My splits". */
  role: string
  label: string
  /** Names the arrow: "Scroll splits". */
  scrollLabel: string
  /** Re-measure when this changes (the items), since the row may start or stop overflowing. */
  watch?: unknown
  /** Layout of the outer box, e.g. a negative margin so items bleed to the screen edge. */
  className?: string
  /** Gap and padding of the row itself. */
  rowClassName?: string
  children: ReactNode
}

// A row that scrolls sideways (wireframes 1e, 1f). While there is more to the right, the last visible item
// fades out and an arrow scrolls to the next item; both go once the end is reached or everything fits.
export const ScrollRail = ({ role, label, scrollLabel, watch, className = "", rowClassName = "", children }: Props) => {
  const ref = useRef<HTMLDivElement>(null)
  const [atEnd, setAtEnd] = useState(true)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const update = () => {
    const el = ref.current
    if (el) setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }
  // While it scrolls, only once it stops: in Safari a re-render mid-scroll (hiding the arrow at the end)
  // halts a smooth scroll wherever it is, even past the end, and the next swipe then springs back there.
  const onScroll = () => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(update, 120)
  }
  // Also on resize: a wider screen can fit every item.
  useEffect(() => {
    update()
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("resize", update)
      clearTimeout(settleTimer.current)
    }
  }, [watch])

  // The arrow brings the first item that's cut off to the start, but never past the end: Safari doesn't
  // clamp a smooth scrollBy on a snapping row, so "80% of the width" used to overshoot into empty space.
  const scrollOn = () => {
    const el = ref.current
    if (!el) return
    const right = el.getBoundingClientRect().right
    const next = [...el.children].find((c) => c.getBoundingClientRect().right > right + 1)
    const max = el.scrollWidth - el.clientWidth
    const to = next ? el.scrollLeft + next.getBoundingClientRect().left - el.getBoundingClientRect().left : max
    el.scrollTo({ left: Math.min(Math.max(0, to), max), behavior: "smooth" })
  }

  return (
    // overflow-x-clip: with the mobile bleed (a negative margin into the page padding), the scrolling row's
    // content otherwise counted toward the page width, so phones laid the page out wider and zoomed out.
    <div className={`relative overflow-x-clip ${className}`}>
      <div
        ref={ref}
        role={role}
        aria-label={label}
        onScroll={onScroll}
        className={`[scrollbar-none] flex snap-x snap-mandatory overflow-x-auto [&::-webkit-scrollbar]:hidden ${rowClassName} ${atEnd ? "" : "mask-r-from-75%"}`}
      >
        {children}
      </div>
      {/* Always in the DOM (faded out at the end): adding or removing it changes the layout. */}
      <Button
        variant="plain"
        size="none"
        aria-label={scrollLabel}
        aria-hidden={atEnd || undefined}
        tabIndex={atEnd ? -1 : undefined}
        onClick={scrollOn}
        className={`absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink-2 shadow-control transition-opacity duration-150 hover:text-ink ${atEnd ? "pointer-events-none opacity-0" : ""}`}
      >
        <ChevronRight size={18} aria-hidden />
      </Button>
    </div>
  )
}
