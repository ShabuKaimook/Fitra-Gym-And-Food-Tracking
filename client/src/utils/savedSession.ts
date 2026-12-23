// The workout in progress, one per day, so it survives leaving the page or a reload. This browser only.
const key = (date: string) => `fitra.session.v1.${date}`

export const loadSavedSession = <T>(date: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key(date)) ?? "null") as T | null
  } catch {
    return null
  }
}

export const saveSession = (date: string, session: unknown) => {
  try {
    localStorage.setItem(key(date), JSON.stringify(session))
  } catch {
    // Storage off or full: the workout still runs, it just isn't kept.
  }
}

export const clearSavedSession = (date: string) => {
  try {
    localStorage.removeItem(key(date))
  } catch {
    // Nothing was saved.
  }
}
