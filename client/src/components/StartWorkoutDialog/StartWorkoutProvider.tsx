import { ROUTE_PATHS, sessionPath } from "@/constants/routePaths"
import { startOfToday, toDateKey, type DateKey } from "@/utils/date"
import { skipAskingToday, skipsAskingToday } from "@/utils/askToStart"
import { loadSavedSession } from "@/utils/savedSession"
import { useCallback, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { StartWorkoutDialog, type StartChoice } from "."
import { StartWorkoutContext } from "./context"

const today = () => toDateKey(startOfToday())

// Today's workout opens at /gym/session; another date's at /gym/session/<date>. ?day=3 = that day of the plan, not
// the next one; ?free=1 = without the plan.
const pathFor = (date?: DateKey, choice?: StartChoice) =>
  (!date || date === today() ? ROUTE_PATHS.GYM_SESSION_TODAY : sessionPath(date)) +
  (choice === "free" ? "?free=1" : choice ? `?day=${choice}` : "")

// Tells the session page to start its timer, not wait for its own Start button.
const START = { state: { start: true } }

// Gives useStartWorkout to the app and shows its "Start workout?" dialog.
export const StartWorkoutProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate()
  // undefined = closed; a DateKey = asking about that day.
  const [asking, setAsking] = useState<DateKey>()

  const start = useCallback(
    (date?: DateKey) => {
      // One is unfinished: go back to it, running again if it was paused. Nothing to ask.
      const saved = loadSavedSession()
      if (saved) navigate(pathFor(saved.date), START)
      else if (skipsAskingToday()) navigate(pathFor(date), START)
      else setAsking(date ?? today())
    },
    [navigate],
  )

  return (
    <StartWorkoutContext value={start}>
      {children}
      {asking && (
        <StartWorkoutDialog
          date={asking}
          onStart={(dontAsk, choice) => {
            if (dontAsk) skipAskingToday()
            navigate(pathFor(asking, choice), START)
          }}
          onClose={() => setAsking(undefined)}
        />
      )}
    </StartWorkoutContext>
  )
}
