import { DiscardDialog } from "@/components/DiscardDialog"
import { useState } from "react"
import { DialogFrame, type FrameProps } from "./Frame"

type Props = Omit<FrameProps, "guard"> & {
  /** There are unsaved changes: closing asks before discarding them. */
  dirty?: boolean
}

// The app's dialog (see DialogFrame). With `dirty`, the user can't lose changes by closing it.
export const Dialog = ({ dirty, onClose, children, ...props }: Props) => {
  const [asking, setAsking] = useState(false)
  const [discard, setDiscard] = useState(false)
  return (
    <>
      <DialogFrame {...props} onClose={onClose} guard={dirty && !discard ? () => setAsking(true) : undefined}>
        {children}
      </DialogFrame>
      {/* Beside the dialog, not inside it: React passes a nested dialog's close up to the outer one. */}
      {asking && (
        <DiscardDialog
          onKeep={() => setAsking(false)}
          onDiscard={() => {
            setDiscard(true)
            onClose()
          }}
        />
      )}
    </>
  )
}
