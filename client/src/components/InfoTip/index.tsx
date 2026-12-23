import { Button } from "@/components/Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "cn"
import { Info } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"

type Props = {
  /** What it explains, for screen readers: "How volume is counted". */
  label: string
  /** The explanation: a sentence or two. */
  children: ReactNode
  /** What to tap: any icon, e.g. <Lock size={15} aria-hidden />. Default ⓘ. */
  icon?: ReactNode
  /** Where it opens: bottom when what it explains is right above. Default top. */
  side?: "top" | "bottom"
  className?: string
}

// A small icon, ⓘ unless told otherwise, that explains what it's next to: on hover or focus, or by tapping (tap again or outside to close).
export const InfoTip = ({ label, children, icon = <Info size={15} aria-hidden />, side = "top", className }: Props) => {
  const [open, setOpen] = useState(false)
  const lastPointer = useRef("mouse")
  // Open or not when the press began; null for a click with no press (keyboard Enter / Space).
  const openOnPress = useRef<boolean | null>(null)
  return (
    <Tooltip
      open={open}
      // Radix opens it on hover and focus; a tap also focuses the button, so only a mouse may open it
      // that way. Taps toggle it in onClick. Closing (tap outside, Esc, mouse away) always goes through.
      onOpenChange={(next) => (!next || lastPointer.current === "mouse") && setOpen(next)}
    >
      <TooltipTrigger asChild>
        <Button
          variant="plain"
          size="none"
          aria-label={label}
          onPointerEnter={(e) => (lastPointer.current = e.pointerType)}
          onPointerDown={(e) => {
            lastPointer.current = e.pointerType
            // Radix counts this press as "outside" the open tooltip and closes it before the click,
            // so the click goes by what it was when the press began.
            openOnPress.current = open
            e.preventDefault()
          }}
          onClick={(e) => {
            e.preventDefault()
            setOpen(!(openOnPress.current ?? open))
            openOnPress.current = null
          }}
          className={cn(
            // 32px to look at, 44px to tap.
            "relative -my-2 ml-0.5 grid size-8 place-items-center rounded-full before:absolute before:-inset-1.5 hover:bg-surface-2",
            open ? "text-primary-ink" : "text-ink-3",
            className,
          )}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>{children}</TooltipContent>
    </Tooltip>
  )
}
