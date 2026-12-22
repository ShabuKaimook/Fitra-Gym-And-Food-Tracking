import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { input } from "@/components/Form"
import { useState } from "react"

type Props = { exercise: string; note: string; onSave: (note: string) => void; onClose: () => void }

// A note for one exercise in the session, e.g. "felt solid", "shoulder twinge on set 3". Mount only while open.
export const NoteDialog = ({ exercise, note, onSave, onClose }: Props) => {
  const [text, setText] = useState(note)
  return (
    <Dialog title="Note" subtitle={exercise} onClose={onClose}>
      {(close) => (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSave(text.trim())
            close()
          }}
        >
          <textarea
            className={`${input} min-h-28 py-2.5`}
            aria-label={`Note for ${exercise}`}
            placeholder="How did it feel? Anything to change next time?"
            maxLength={300}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Save note</Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
