/** How a workout's sets are shown: rows of numbers, or numbered rings like the workout session. */
export type HistoryView = "table" | "sets"

const KEY = "fitra.history.view"

/** The view picked last time in this browser; Table the first time. */
export const loadView = (): HistoryView => {
  try {
    return localStorage.getItem(KEY) === "sets" ? "sets" : "table"
  } catch {
    return "table"
  }
}

export const saveView = (view: HistoryView) => {
  try {
    localStorage.setItem(KEY, view)
  } catch {
    // Storage off: it starts on Table next time.
  }
}
