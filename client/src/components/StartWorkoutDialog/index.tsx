import { Button } from "@/components/Button"
import { Checkbox } from "@/components/Checkbox"
import { Dialog } from "@/components/Dialog"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { fromDateKey, type DateKey } from "@/utils/date"
import { useState } from "react"

type DialogProps = { date: DateKey; onStart: (dontAskToday: boolean) => void; onClose: () => void }

// Asks before a session starts, naming the workout. Mount only while open.
export const StartWorkoutDialog = ({ date, onStart, onClose }: DialogProps) => {
  const { data: workout, isPending } = usePlannedWorkout(fromDateKey(date))
  const [dontAsk, setDontAsk] = useState(false)
  const subtitle = isPending
    ? "Loading the workout…"
    : workout
      ? `${workout.name}, ${workout.exercises.length} exercises, about ${workout.minutes} min. The timer starts now.`
      : "Nothing is planned for this day."

  return (
    <Dialog title="Start workout?" subtitle={subtitle} onClose={onClose}>
      {(close) => (
        <>
          <Checkbox checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} className="text-sm font-bold">
            Don't ask again today
          </Checkbox>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              disabled={!workout}
              onClick={() => {
                close()
                onStart(dontAsk)
              }}
            >
              Start
            </Button>
          </div>
        </>
      )}
    </Dialog>
  )
}
