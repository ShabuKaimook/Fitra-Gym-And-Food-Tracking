import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"

type Props = {
  done: number
  total: number
  minutes: number
  /** The workout already logged that day, which this one replaces. */
  replaces?: string
  saving: boolean
  onFinish: () => void
  onClose: () => void
}

// Asked before saving the session. Mount only while open.
export const FinishDialog = ({ done, total, minutes, replaces, saving, onFinish, onClose }: Props) => (
  <Dialog
    title="Finish workout?"
    subtitle={[
      `${done} of ${total} sets done, ${minutes} min.`,
      done < total && "Sets not logged aren't saved.",
      replaces && `This replaces ${replaces}, already logged that day.`,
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
        <Button loading={saving} onClick={onFinish}>
          {saving ? "Saving" : "Finish"}
        </Button>
      </div>
    )}
  </Dialog>
)
