import { startOfToday, toDateKey } from "./date"

// "Don't ask again today" in the Start workout? dialog: the day it was ticked. Only this browser remembers it, which
// is all it needs.
const KEY = "fitra.start-workout.skip-on"
const today = () => toDateKey(startOfToday())

export const skipsAskingToday = () => {
  try {
    return localStorage.getItem(KEY) === today()
  } catch {
    return false
  }
}

export const skipAskingToday = () => {
  try {
    localStorage.setItem(KEY, today())
  } catch {
    // Private mode or storage off: it just asks again next time.
  }
}

/** After finishing a workout: starting another one the same day replaces it, so that asks again. */
export const askToStartAgain = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was saved.
  }
}
