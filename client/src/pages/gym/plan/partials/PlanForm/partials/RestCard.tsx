import { Checkbox } from "@/components/Checkbox"
import { Card } from "@/components/Card"
import { Stepper } from "@/components/Stepper"
import { formatRest } from "@/utils/date"
import { askToNotify, notifySupport } from "@/utils/notifications"
import type { PlanRest } from "@/services/WorkoutService/types/Workout"
import { Info } from "lucide-react"
import { useState } from "react"

type Props = { rest: PlanRest; onChange: (change: Partial<PlanRest>) => void }

const OPTIONS: { key: "autoStart" | "alertAtEnd"; label: string }[] = [
  { key: "autoStart", label: "Start the timer after each completed set" },
  { key: "alertAtEnd", label: "Sound and vibrate when the rest ends" },
]

// The plan's rest between sets (every exercise uses it unless changed in its targets) and the timer's options.
export const RestCard = ({ rest, onChange }: Props) => {
  const support = notifySupport()
  // Why the notification box is off, when it is: not installed, or permission refused.
  const [blocked, setBlocked] = useState(
    support === "ok" && Notification.permission === "denied" ? "Notifications are blocked for Fitra in Settings." : "",
  )

  // Ticking it asks for permission first (it must come from the tap); a refusal leaves it unticked.
  const toggleNotify = async (on: boolean) => {
    if (!on) return onChange({ notifyAtEnd: false })
    const allowed = await askToNotify()
    onChange({ notifyAtEnd: allowed })
    setBlocked(allowed ? "" : "Notifications are blocked for Fitra in Settings.")
  }

  return (
    <Card className="flex flex-col gap-4 p-5 lg:p-6">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 type-card-title font-extrabold">Default rest</h2>
          <p className="m-0 text-xs text-ink-2">Between sets</p>
        </div>
        <Stepper
          label="Default rest"
          value={rest.seconds}
          onChange={(seconds) => onChange({ seconds })}
          min={15}
          max={600}
          step={15}
          format={formatRest}
          className="w-32 flex-none"
        />
      </div>
      {/* As tall as the details card beside it: the options share the room. */}
      <div className="flex flex-1 flex-col justify-evenly">
        {OPTIONS.map(({ key, label }) => (
          <Checkbox key={key} checked={rest[key]} onChange={(e) => onChange({ [key]: e.target.checked })}>
            {label}
          </Checkbox>
        ))}
        {support !== "unsupported" && (
          <Checkbox
            checked={rest.notifyAtEnd}
            disabled={support === "install"}
            onChange={(e) => toggleNotify(e.target.checked)}
            className={support === "install" ? "cursor-default text-ink-3" : undefined}
          >
            Send a notification when the rest ends
          </Checkbox>
        )}
        {(support === "install" || blocked) && (
          <p className="m-0 flex items-start gap-1.5 pl-8 text-xs text-ink-2" aria-live="polite">
            <Info size={14} aria-hidden className="mt-px flex-none text-ink-3" />
            {support === "install" ? "Add Fitra to your Home Screen to get notifications." : blocked}
          </p>
        )}
      </div>
    </Card>
  )
}
