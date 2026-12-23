import { Button } from "@/components/Button"
import { cn } from "cn"
import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

type Props = {
  open: boolean
  children: ReactNode
  /** For the button's aria-controls. */
  id?: string
  /** From this width on it's always open, e.g. a list that only folds on phones. */
  alwaysOpenFrom?: keyof typeof ALWAYS_OPEN
  className?: string
  /** Classes on the box around children. */
  innerClassName?: string
}

const ALWAYS_OPEN = { lg: "lg:visible lg:grid-rows-[1fr]", xl: "xl:visible xl:grid-rows-[1fr]" }

// Content that slides open and shut: grid rows 0fr → 1fr. invisible keeps it from the keyboard and screen readers
// once it has slid shut. Open it with CollapseButton, or any button with a CollapseChevron.
export const Collapse = ({ open, children, id, alwaysOpenFrom, className, innerClassName }: Props) => (
  <div
    id={id}
    className={cn(
      "grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
      alwaysOpenFrom && ALWAYS_OPEN[alwaysOpenFrom],
      className,
    )}
  >
    <div className={cn("min-h-0 min-w-0 overflow-hidden", innerClassName)}>{children}</div>
  </div>
)

/** The V that turns over when its content is open. pointer-events-none: turned, it would sit on top of a button stretched
 * over its row and swallow the click. */
export const CollapseChevron = ({
  open,
  size = 18,
  className,
}: {
  open: boolean
  size?: number
  className?: string
}) => (
  <ChevronDown
    size={size}
    aria-hidden
    className={cn(
      "pointer-events-none flex-none transition-transform duration-300 motion-reduce:transition-none",
      open && "rotate-180",
      className,
    )}
  />
)

type ButtonProps = {
  open: boolean
  onToggle: () => void
  /** What it shows, for screen readers: "all exercises" → "Show all exercises" / "Hide all exercises". */
  what: string
  /** The Collapse's id. */
  controls?: string
  className?: string
}

// A V across the bottom of a card that opens the rest of it.
export const CollapseButton = ({ open, onToggle, what, controls, className }: ButtonProps) => (
  <Button
    variant="plain"
    size="none"
    aria-expanded={open}
    aria-controls={controls}
    aria-label={`${open ? "Hide" : "Show"} ${what}`}
    onClick={onToggle}
    className={cn("grid min-h-11 w-full place-items-center rounded-xl text-ink-2", className)}
  >
    <CollapseChevron open={open} size={20} />
  </Button>
)
