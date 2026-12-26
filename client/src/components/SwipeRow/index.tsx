import { Button } from "@/components/Button"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"
import { useLayoutEffect, useRef, type ReactNode } from "react"

export type SwipeAction = {
  /** Under the icon, e.g. "Delete". */
  label: string
  /** For screen readers, naming what it acts on: "Delete Boiled egg". Default: the label. */
  ariaLabel?: string
  icon: LucideIcon
  /** danger (red) for removing; primary (orange, default) for the rest. */
  tone?: keyof typeof TONES
  onClick: () => void
}

type Props = {
  /** Shown by sliding the row left, at its right edge. */
  slideLeft?: SwipeAction
  /** Shown by sliding the row right, at its left edge. Give either or both. */
  slideRight?: SwipeAction
  children: ReactNode
  /** The row's own layout and padding, e.g. "gap-3 px-3.5 py-2". */
  className?: string
}

const TONES = {
  danger: { panel: "bg-danger", shortcut: "hover:bg-danger/10 hover:text-danger" },
  primary: { panel: "bg-primary", shortcut: "hover:bg-primary-50 hover:text-primary-ink" },
}

// At rest the row sits past the slideRight action, which comes before it in the scroller.
const settle = (row: Element, behavior: ScrollBehavior) => {
  const before = row.querySelector<HTMLElement>("[data-slide-right]")
  row.scrollTo({ left: before?.offsetWidth ?? 0, behavior })
}

// A row that slides sideways to show an action. Native scroll snapping does the swipe, so scrolling the page
// still works; focusing an action from the keyboard scrolls it into view. With a mouse, its icon shows on hover.
export const SwipeRow = ({ slideLeft, slideRight, children, className }: Props) => {
  const scroller = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (scroller.current) settle(scroller.current, "instant")
  }, [])

  const panel = (action: SwipeAction, side: string) => (
    <Button
      variant="plain"
      size="none"
      aria-label={action.ariaLabel ?? action.label}
      onClick={(e) => {
        const row = e.currentTarget.closest("[data-swipe-row]")
        action.onClick()
        if (row) settle(row, "smooth")
      }}
      className={cn(
        "flex w-22 flex-none flex-col items-center justify-center gap-0.5 bg-clip-content text-xs font-extrabold text-on-primary",
        TONES[action.tone ?? "primary"].panel,
        side,
      )}
    >
      <action.icon size={20} aria-hidden />
      {action.label}
    </Button>
  )

  return (
    <div
      ref={scroller}
      data-swipe-row
      className="flex snap-x snap-mandatory scrollbar-none overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
    >
      {slideRight && (
        <div data-slide-right className="flex flex-none snap-start">
          {panel(slideRight, "pr-px")}
        </div>
      )}
      <div className={cn("group relative flex w-full flex-none snap-start snap-always", className)}>
        {children}
        {/* The mouse's shortcut; keyboards and screen readers use the panels beside it. */}
        <div className="absolute right-3.5 bottom-2 flex opacity-0 group-hover:opacity-100 [@media(hover:none)]:hidden">
          {[slideRight, slideLeft].map(
            (action) =>
              action && (
                <Button
                  key={action.label}
                  variant="plain"
                  size="none"
                  tabIndex={-1}
                  aria-hidden
                  onClick={action.onClick}
                  className={cn(
                    "grid size-8 place-items-center rounded-xl text-ink-2",
                    TONES[action.tone ?? "primary"].shortcut,
                  )}
                >
                  <action.icon size={16} />
                </Button>
              ),
          )}
        </div>
      </div>
      {slideLeft && panel(slideLeft, "snap-end pl-px")}
    </div>
  )
}
