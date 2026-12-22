import type { DateKey } from "@/utils/date"
import { createContext, useContext } from "react"

/** Opens a workout session: asks first, unless "Don't ask again today" was ticked. No date = today. */
export type StartWorkout = (date?: DateKey) => void

export const StartWorkoutContext = createContext<StartWorkout | null>(null)

// Every Start workout button (Gym, Home, the Log menu and sheet) calls this rather than linking to the
// session, so they all ask first. Needs StartWorkoutProvider above it (AppLayout has one).
export const useStartWorkout = () => {
  const start = useContext(StartWorkoutContext)
  if (!start) throw new Error("useStartWorkout needs a StartWorkoutProvider")
  return start
}
