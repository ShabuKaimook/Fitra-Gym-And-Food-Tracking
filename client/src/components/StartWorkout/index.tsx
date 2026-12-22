import { Button } from "@/components/Button"
import { Checkbox } from "@/components/Checkbox"
import { Dialog } from "@/components/Dialog"
import { ROUTE_PATHS, sessionPath } from "@/constants/routePaths"
import { usePlannedWorkout } from "@/hooks/queries/usePlannedWorkout"
import { fromDateKey, startOfToday, toDateKey, type DateKey } from "@/utils/date"
import { useCallback, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { StartWorkoutContext } from "./context"

// "Don't ask again today": the day it was ticked. Only this browser remembers it, which is all it needs.
const SKIP_KEY = "fitra.start-workout.skip-on"
const today = () => toDateKey(startOfToday())
const skippingToday = () => {
  try {
    return localStorage.getItem(SKIP_KEY) === today()
  } catch {
    return false
  }
}
const skipToday = () => {
  try {
    localStorage.setItem(SKIP_KEY, today())
  } catch {
    // Private mode or storage off: it just asks again next time.
  }
}

// Today's workout opens at /gym/session; another day's at /gym/session/<date>.
const pathFor = (date: DateKey | undefined) =>
  !date || date === today() ? ROUTE_PATHS.GYM_SESSION_TODAY : sessionPath(date)

// Gives useStartWorkout to the app and shows its "Start workout?" dialog.
export const StartWorkoutProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate()
  // undefined = closed; a DateKey = asking about that day.
  const [asking, setAsking] = useState<DateKey>()

  const start = useCallback(
    (date?: DateKey) => {
      if (skippingToday()) navigate(pathFor(date))
      else setAsking(date ?? today())
    },
    [navigate],
  )

  return (
    <StartWorkoutContext value={start}>
      {children}
      {asking && (
        <StartDialog
          date={asking}
          onStart={(dontAsk) => {
            if (dontAsk) skipToday()
            navigate(pathFor(asking))
          }}
          onClose={() => setAsking(undefined)}
        />
      )}
    </StartWorkoutContext>
  )
}

type DialogProps = { date: DateKey; onStart: (dontAskToday: boolean) => void; onClose: () => void }

// Asks before a session starts, naming the workout. Mount only while open.
const StartDialog = ({ date, onStart, onClose }: DialogProps) => {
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
