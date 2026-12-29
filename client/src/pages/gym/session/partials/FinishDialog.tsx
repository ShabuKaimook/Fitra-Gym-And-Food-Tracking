import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"

type Props = {
  done: number
  total: number
  minutes: number
  saving: boolean
  /** Nothing logged and no plan day to tick off, so there is nothing to finish. */
  empty: boolean
  onFinish: () => void
  onClose: () => void
}

// Asked before saving the session. Mount only while open.
export const FinishDialog = ({ done, total, minutes, saving, empty, onFinish, onClose }: Props) => (
  <Dialog
    title="Finish workout?"
    subtitle={[
      `${done} of ${total} sets done, ${minutes} min.`,
      done < total && "Sets not logged aren't saved.",
      empty && "Log a set first: there is nothing to save.",
    ]
      .filter(Boolean)
      .join(" ")}
    onClose={onClose}
  >
    {(close) => (
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={close} disabled={saving}>
          Keep going
        </Button>
        <Button loading={saving} disabled={empty} onClick={onFinish}>
          {saving ? "Saving" : "Finish"}
        </Button>
      </div>
    )}
  </Dialog>
)
