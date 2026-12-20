import { IconButton } from "@/components/IconButton"
import { X } from "lucide-react"
import { Sheet } from "@/components/Sheet"
import { type ComponentProps } from "react"
import { ExercisePicker } from "@/components/ExercisePicker"

type Props = Omit<ComponentProps<typeof ExercisePicker>, "header"> & {
  onClose: () => void
  /** Extra classes for the sheet, e.g. to be a large dialog on desktop (see Sheet). */
  className?: string
}

// The exercise picker as a full-screen sheet: the split builder on phones (desktop docks it beside the
// day), and Add exercise in a workout session. Mount it only while open: it opens on mount, and onClose
// is the parent's cue to unmount.
export const ExercisePickerSheet = ({ onClose, onAdd, className, ...picker }: Props) => (
  <Sheet label={`Add to ${picker.target}`} onClose={onClose} className={className}>
    {(close) => (
      <div className="flex h-full flex-col px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <ExercisePicker
          {...picker}
          // Adding is the end of picking: back to the day.
          onAdd={(ids) => {
            onAdd(ids)
            close()
          }}
          header={
            <IconButton label="Close" size="lg" onClick={close} className="-ml-2">
              <X size={20} aria-hidden />
            </IconButton>
          }
        />
      </div>
    )}
  </Sheet>
)
