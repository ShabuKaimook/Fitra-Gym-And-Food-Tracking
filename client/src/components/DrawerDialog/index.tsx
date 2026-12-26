import { Dialog } from "@/components/Dialog"
import { DiscardDialog } from "@/components/DiscardDialog"
import { IconButton } from "@/components/IconButton"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { X } from "lucide-react"
import { useState, type ReactNode } from "react"

type Props = {
  title: string
  /** Called once it has closed; the parent's cue to unmount it. */
  onClose: () => void
  /** Content below the header; it gets close(), for after saving or picking. */
  children: (close: () => void) => ReactNode
  /** There are unsaved changes: closing asks before discarding them. */
  dirty?: boolean
}

// As long as the drawer takes to slide away (vaul's own duration).
const SLIDE_MS = 500

// On phones a drawer that slides up and can be dragged down; on wider screens the usual Dialog.
// Mount it only while open.
export const DrawerDialog = (props: Props) => {
  const phone = useMediaQuery("(max-width: 639px)")
  return phone ? (
    <PhoneDrawer {...props} />
  ) : (
    <Dialog title={props.title} onClose={props.onClose} dirty={props.dirty} focusField={false}>
      {props.children}
    </Dialog>
  )
}

const PhoneDrawer = ({ title, onClose, children, dirty }: Props) => {
  const [open, setOpen] = useState(true)
  const [asking, setAsking] = useState(false)
  const close = () => {
    setOpen(false)
    setTimeout(onClose, SLIDE_MS)
  }
  const cancel = () => (dirty ? setAsking(true) : close())
  return (
    // Not dismissible while dirty, so a swipe down springs back instead of losing the changes.
    <Drawer open={open} dismissible={!dirty} onOpenChange={(next) => !next && cancel()}>
      <DrawerContent
        aria-describedby={undefined}
        onPointerDownOutside={() => dirty && setAsking(true)}
        // Focus the drawer itself: focusing the first control would show its ring, or raise the keyboard.
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          ;(e.currentTarget as HTMLElement).focus()
        }}
      >
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-5 pt-3">
          <div className="flex items-center justify-between gap-2">
            <DrawerTitle className="m-0 text-xl font-extrabold tracking-tight">{title}</DrawerTitle>
            <IconButton label="Close" onClick={cancel} className="-mr-2">
              <X size={18} aria-hidden />
            </IconButton>
          </div>
          {children(close)}
        </div>
        {/* Inside the drawer: outside it, the drawer's focus and pointer lock would block this. */}
        {asking && (
          <DiscardDialog
            onKeep={() => setAsking(false)}
            onDiscard={() => {
              setAsking(false)
              close()
            }}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}
