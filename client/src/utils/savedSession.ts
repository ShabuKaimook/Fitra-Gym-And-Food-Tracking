import type { DateKey } from "./date"

// The workout in progress, running or paused: only one at a time, with the day it was started for, so it is still
// found after midnight. It survives leaving the page or a reload. This browser only.
const KEY = "fitra.session.v2"

export const loadSavedSession = <T>(): { date: DateKey; session: T } | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as { date: DateKey; session: T } | null
  } catch {
    return null
  }
}

export const saveSession = (date: DateKey, session: unknown) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ date, session }))
  } catch {
    // Storage off or full: the workout still runs, it just isn't kept.
  }
}

export const clearSavedSession = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was saved.
  }
}
