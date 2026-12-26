import { Button } from "@/components/Button"
import { DialogFrame } from "@/components/Dialog/Frame"

type Props = {
  /** Closed without discarding. */
  onKeep: () => void
  onDiscard: () => void
}

// "Discard changes?", asked before closing something edited but not saved. Mount it only while asking.
export const DiscardDialog = ({ onKeep, onDiscard }: Props) => (
  <DialogFrame title="Discard changes?" subtitle="What you changed won't be saved." onClose={onKeep}>
    {(close) => (
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={close}>
          Keep editing
        </Button>
        <Button onClick={onDiscard}>Discard</Button>
      </div>
    )}
  </DialogFrame>
)
