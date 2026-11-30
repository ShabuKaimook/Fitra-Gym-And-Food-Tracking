import { Card } from "@/components/Card"
import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { NotebookPen } from "lucide-react"
import { useId, useState } from "react"
import { cardLabel } from "./ui"

type Props = { note: string; saving: boolean; onSave: (note: string, onDone: () => void) => void }

const PLACEHOLDER = "How did today go? Mood, soreness, anything worth remembering."

// The day's note: the card shows it (or a prompt), and tapping anywhere on it opens a dialog to write it.
// Desktop: full width when it's alone in its row (no workout that day); :first-child also outranks the
// grid-area reset.
export const NoteCard = ({ note, saving, onSave }: Props) => {
  const [editing, setEditing] = useState(false)
  return (
    <>
      <Card
        as="button"
        type="button"
        aria-label={note ? `Notes: ${note}. Edit` : "Add a note"}
        onClick={() => setEditing(true)}
        className="flex min-w-0 cursor-pointer flex-col gap-2 text-left transition-colors [grid-area:note] hover:border-line lg:[grid-area:auto] lg:first:[grid-column:1/-1]"
      >
        <span className={cardLabel}>
          <NotebookPen size={15} aria-hidden />
          Notes
        </span>
        <span className={`line-clamp-3 type-body whitespace-pre-line ${note ? "text-ink" : "text-ink-3"}`}>
          {note || PLACEHOLDER}
        </span>
      </Card>
      {editing && <NoteDialog note={note} saving={saving} onSave={onSave} onClose={() => setEditing(false)} />}
    </>
  )
}

const NoteDialog = ({ note, saving, onSave, onClose }: Props & { onClose: () => void }) => {
  const id = useId()
  const [text, setText] = useState(note)
  return (
    <Dialog title="Notes" onClose={onClose} className="sm:max-w-md">
      {(close) => (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSave(text.trim(), close)
          }}
        >
          <label htmlFor={id} className="sr-only">
            Note
          </label>
          <textarea
            id={id}
            rows={6}
            maxLength={1000}
            placeholder={PLACEHOLDER}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-36 resize-y rounded-2xl border border-line bg-surface-2 px-3 py-2 text-base leading-6 focus-fade"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={text.trim() === note}>
              {saving ? "Saving" : "Save note"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
