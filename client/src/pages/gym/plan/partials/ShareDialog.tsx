import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { input } from "@/components/Form"
import { latestDays } from "@/services/WorkoutService/plans"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Check, Link2, Share2, X } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"
import { countOf, daysAWeek } from "../plan"
import { sharePath } from "../share"

type Props = { plan: TrainingPlan; library: Exercise[]; onClose: () => void }

// Shares a plan as a link that carries it: whoever opens it gets New plan filled in, a copy of their own.
// Mount only while open.
export const ShareDialog = ({ plan, library, onClose }: Props) => {
  const url = window.location.origin + sharePath(plan, library)
  // The browser won't copy (no permission, or not a secure page): show the link to copy by hand.
  const [byHand, setByHand] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copied")
      return true
    } catch {
      setByHand(true)
      return false
    }
  }
  const send = async () => {
    try {
      await navigator.share({ title: plan.name, url })
      return true
    } catch {
      // Closed without sending: stay here.
      return false
    }
  }

  return (
    <Dialog
      title="Share plan"
      subtitle={`${plan.name}, ${daysAWeek(latestDays(plan).length)}, ${countOf(plan.weeks, "week")}`}
      onClose={onClose}
    >
      {(close) => (
        <>
          <ul className="m-0 flex list-none flex-col gap-2 rounded-2xl bg-surface-2 px-3.5 py-3 text-sm">
            <li className="flex items-center gap-2 font-bold">
              <Check size={16} aria-hidden className="flex-none text-primary" />
              Days, exercises, sets, reps and rest
            </li>
            <li className="flex items-center gap-2 text-ink-2">
              <X size={16} aria-hidden className="flex-none" />
              Not your weights or your progress
            </li>
          </ul>
          <p className="m-0 type-body text-ink-2">
            Anyone with the link gets their own copy. Changes they make don't touch yours.
          </p>
          {byHand && (
            <input
              className={input}
              aria-label="Share link"
              readOnly
              value={url}
              autoFocus
              onFocus={(e) => e.target.select()}
            />
          )}
          <div className="grid auto-cols-fr grid-flow-col gap-2">
            <Button
              variant={"share" in navigator ? "outline" : "primary"}
              onClick={async () => (await copy()) && close()}
            >
              <Link2 size={15} aria-hidden />
              Copy link
            </Button>
            {"share" in navigator && (
              <Button onClick={async () => (await send()) && close()}>
                <Share2 size={15} aria-hidden />
                Send
              </Button>
            )}
          </div>
        </>
      )}
    </Dialog>
  )
}
