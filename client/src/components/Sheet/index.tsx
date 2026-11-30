import { cn } from "cn"
import { useEffect, useState, type ReactNode } from "react"

type Props = {
  /** Read by screen readers as the sheet's name, e.g. "New exercise". */
  label: string
  /** Called once it has closed (Esc or close()); the parent's cue to unmount it. */
  onClose: () => void
  /** Content; as a function it gets close(), for a close button or after saving. */
  children: ReactNode | ((close: () => void) => ReactNode)
  /** Extra classes, e.g. "lg:m-auto lg:h-[90dvh] lg:max-w-5xl lg:rounded-4xl" to be a large dialog on desktop. */
  className?: string
}

// A screen over the page (picker, new exercise) so what's underneath isn't lost: full screen with the
// grey page background. Native <dialog> gives focus trapping, Esc and an inert page. Mount it only
// while open: it opens on mount. The content draws its own header and close button.
export const Sheet = ({ label, onClose, children, className }: Props) => {
  // State, not a ref: close() goes to children during render, which a ref can't be read in.
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  // showModal() focuses the first button (the close X), which then shows its focus ring before anyone has
  // touched the keyboard. Focus the sheet itself instead; Tab still reaches the X first.
  useEffect(() => {
    if (!dialog) return
    dialog.showModal()
    dialog.focus()
  }, [dialog])
  const close = () => dialog?.close()

  return (
    <dialog
      ref={setDialog}
      aria-label={label}
      tabIndex={-1}
      onClose={onClose}
      className={cn(
        "m-0 h-dvh max-h-none w-full max-w-none bg-canvas p-0 text-ink outline-none backdrop:bg-ink/40",
        className,
      )}
    >
      {typeof children === "function" ? children(close) : children}
    </dialog>
  )
}
