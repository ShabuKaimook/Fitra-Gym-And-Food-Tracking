import { Button } from "@/components/Button"
import { cn } from "cn"
import { useEffect, type ReactNode } from "react"

type Props = {
  /** The form Save submits (the bar sits outside it). */
  formId: string
  /** Where Cancel goes. */
  backTo: string
  saving: boolean
  /** "Save plan" */
  label: string
  /** Something to save? A new item always is; an edit only once something changed. */
  dirty?: boolean
  /** Extra status after the save state, e.g. "3 training days". */
  status?: ReactNode
  /** From lg, shown in place of the save state. */
  note?: ReactNode
  className?: string
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)

// Desktop editor footer (7A): pinned to the bottom of the screen while the form scrolls, with the save
// state on the left and Cancel / Save on the right. ⌘S (Ctrl+S) saves. Put it last in the page so it
// sticks; phones use the MobileSaveBar (or a Save in the header).
export const SaveBar = ({ formId, backTo, saving, label, dirty = true, status, note, className }: Props) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "s") return
      // Never the browser's "Save page"; and not while a dialog (e.g. Update plans) is asking something.
      e.preventDefault()
      if (document.querySelector("dialog[open]")) return
      ;(document.getElementById(formId) as HTMLFormElement | null)?.requestSubmit()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [formId])

  return (
    <div
      className={cn(
        "sticky bottom-4 z-10 flex items-center gap-3 rounded-3xl border border-line/80 bg-surface py-2.5 pr-2.5 pl-5 shadow-float max-md:hidden",
        className,
      )}
    >
      {note && <span className="min-w-0 text-xs text-ink-2 max-lg:hidden">{note}</span>}
      <span
        className={cn("size-2 flex-none rounded-full", dirty ? "bg-primary" : "bg-track", note && "lg:hidden")}
        aria-hidden
      />
      <span className={cn("min-w-0 truncate type-body font-medium text-ink-2", note && "lg:hidden")} aria-live="polite">
        {dirty ? "Unsaved changes" : "No changes"}
        {status && <span className="text-ink-3"> · {status}</span>}
      </span>
      <Button variant="outline" to={backTo} className="ml-auto">
        Cancel
      </Button>
      <Button type="submit" form={formId} loading={saving}>
        {saving ? (
          "Saving"
        ) : (
          <>
            {label}
            <kbd className="rounded-sm border border-on-primary/40 px-1 font-sans text-xs font-medium">
              {isMac ? "⌘S" : "Ctrl S"}
            </kbd>
          </>
        )}
      </Button>
    </div>
  )
}
