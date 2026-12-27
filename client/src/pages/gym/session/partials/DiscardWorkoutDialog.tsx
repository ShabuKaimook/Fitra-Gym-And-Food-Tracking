import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"

type Props = { onDiscard: () => void; onClose: () => void }

// Asked before a workout in progress is thrown away. Mount only while open.
export const DiscardWorkoutDialog = ({ onDiscard, onClose }: Props) => (
  <Dialog title="Discard workout?" subtitle="Nothing from it is saved." onClose={onClose}>
    {(close) => (
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={close}>
          Keep it
        </Button>
        <Button onClick={onDiscard}>Discard</Button>
      </div>
    )}
  </Dialog>
)
