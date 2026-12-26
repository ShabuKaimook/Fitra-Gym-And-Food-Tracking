import { IconButton } from "@/components/IconButton"
import { cn } from "cn"
import { X } from "lucide-react"
import { useEffect, useId, useLayoutEffect, useState, type ReactNode } from "react"

export type FrameProps = {
  title: string
  /** Muted line under the title, e.g. "Mon, Upper, 5 exercises". */
  subtitle?: ReactNode
  /** Called once it has closed (X, Esc, backdrop or close()); the parent's cue to unmount it. */
  onClose: () => void
  /** Content below the header. As a function it gets close(), for after saving, and cancel(), for a Cancel
   * button: cancel() is a close the user asked for, so `guard` applies to it. */
  children: ReactNode | ((close: () => void, cancel: () => void) => ReactNode)
  /** When set, the user's closes (X, Esc, backdrop, cancel()) call this instead of closing. */
  guard?: () => void
  /** Extra classes on the dialog, e.g. "max-w-md" for a wider one. */
  className?: string
  /** false: don't focus the first text box, so a phone's keyboard stays down until it's tapped. */
  focusField?: boolean
}

// Centred modal. On phones, one with a text field sits near the bottom instead, resting on the keyboard;
// one without (a confirm, checkboxes) stays centred. Native <dialog> gives focus trapping, Esc and an
// inert page. Mount it only while open: it opens on mount and focuses its first input or text box, if it has one.
export const DialogFrame = ({
  title,
  subtitle,
  onClose,
  children,
  guard,
  className,
  focusField = true,
}: FrameProps) => {
  // State, not a ref: close() goes to children during render, which a ref can't be read in.
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const titleId = useId()
  const close = () => dialog?.close()
  const cancel = guard ?? close

  // Layout effect: still inside the tap that opened it, which iOS needs before focus() may raise the keyboard.
  useLayoutEffect(() => {
    if (!dialog) return
    dialog.showModal()
    // No text field (checkboxes don't count): focus the dialog itself, not the first button or checkbox, which would show its ring.
    const field = focusField && dialog.querySelector<HTMLElement>("input:not([type=checkbox],[type=radio]), textarea")
    ;(field || dialog).focus()
  }, [dialog, focusField])

  // --kb = how much of the page the keyboard covers, so the phone sheet's bottom sits on top of it.
  // --vvh = the height left to see, which the sheet must fit in (dvh doesn't shrink for iOS's keyboard).
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv || !dialog) return
    const update = () => {
      dialog.style.setProperty(
        "--kb",
        `${Math.max(0, document.documentElement.clientHeight - vv.offsetTop - vv.height)}px`,
      )
      dialog.style.setProperty("--vvh", `${vv.height}px`)
      // The shorter sheet may have left the field being typed in scrolled out of its box.
      const field = document.activeElement
      if (field && dialog.querySelector("[data-scroll-area]")?.contains(field))
        field.scrollIntoView({ block: "nearest" })
    }
    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)
    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
    }
  }, [dialog])

  return (
    <dialog
      ref={setDialog}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-sm rounded-4xl bg-surface p-5 text-ink shadow-float outline-none backdrop:animate-fade-in backdrop:bg-ink/40 open:flex open:flex-col motion-reduce:backdrop:animate-none max-sm:max-h-[calc(var(--vvh,100dvh)-16px)] max-sm:w-[calc(100%-1rem)] max-sm:max-w-none max-sm:has-[input:not([type=checkbox],[type=radio]),textarea]:mt-auto max-sm:has-[input:not([type=checkbox],[type=radio]),textarea]:mb-[calc(var(--kb,0px)+8px)]",
        className,
      )}
      // A click on the dialog itself (not its content) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && cancel()}
      onCancel={(e) => {
        if (!guard) return
        e.preventDefault()
        guard()
      }}
      onClose={onClose}
    >
      {/* min-h-0, here and in a child that should, lets a long part shrink and scroll with the rest in view. */}
      <div className="flex min-h-0 flex-col gap-4">
        <div className="flex flex-none items-start justify-between gap-2">
          <div>
            <h2 id={titleId} className="m-0 text-xl font-extrabold tracking-tight">
              {title}
            </h2>
            {subtitle && <p className="m-0 text-xs text-ink-2">{subtitle}</p>}
          </div>
          <IconButton label="Close" onClick={cancel} className="-mr-2">
            <X size={18} aria-hidden />
          </IconButton>
        </div>
        {typeof children === "function" ? children(close, cancel) : children}
      </div>
    </dialog>
  )
}
