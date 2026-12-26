import { Button } from "@/components/Button"
import { Trash2 } from "lucide-react"
import type { ReactNode } from "react"

type Props = {
  /** What's being deleted, for screen readers. */
  name: string
  onDelete: () => void
  children: ReactNode
}

// A list row that slides left to show Delete. Native scroll snapping does the swipe, so scrolling the page
// still works; focusing Delete from the keyboard scrolls it into view. With a mouse, a bin shows on hover.
export const SwipeRow = ({ name, onDelete, children }: Props) => (
  <li className="relative not-first:before:absolute not-first:before:inset-x-3.5 not-first:before:top-0 not-first:before:h-px not-first:before:bg-line">
    <div className="flex snap-x snap-mandatory scrollbar-none overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden">
      <div className="group relative flex w-full flex-none snap-start gap-3 px-3.5 py-2">
        {children}
        {/* The mouse's shortcut; keyboards and screen readers use the Delete beside it. */}
        <Button
          variant="plain"
          size="none"
          tabIndex={-1}
          aria-hidden
          onClick={onDelete}
          className="absolute right-3.5 bottom-2 grid size-8 place-items-center rounded-xl text-ink-2 opacity-0 group-hover:opacity-100 hover:bg-danger/10 hover:text-danger [@media(hover:none)]:hidden"
        >
          <Trash2 size={16} />
        </Button>
      </div>
      <Button
        variant="plain"
        size="none"
        aria-label={`Delete ${name}`}
        onClick={onDelete}
        className="flex w-22 flex-none snap-end flex-col items-center justify-center gap-0.5 bg-danger bg-clip-content pl-px text-xs font-extrabold text-on-primary"
      >
        <Trash2 size={20} aria-hidden />
        Delete
      </Button>
    </div>
  </li>
)
