import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { Plus } from "lucide-react"

type Props = {
  sets: number
  minutes: number
  saving: boolean
  onAdd: () => void
  onFinish: () => void
  onClose: () => void
}

// Comes up once every exercise is done: more, or finish. Closing it keeps the session open. Mount only while open.
export const AllDoneDialog = ({ sets, minutes, saving, onAdd, onFinish, onClose }: Props) => (
  <Dialog title="All exercises done" subtitle={`${sets} sets, ${minutes} min. Want to do more?`} onClose={onClose}>
    {(close) => (
      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          disabled={saving}
          onClick={() => {
            close()
            onAdd()
          }}
        >
          <Plus size={16} aria-hidden />
          Add exercise
        </Button>
        <Button loading={saving} onClick={onFinish}>
          {saving ? "Saving" : "Finish workout"}
        </Button>
      </div>
    )}
  </Dialog>
)
