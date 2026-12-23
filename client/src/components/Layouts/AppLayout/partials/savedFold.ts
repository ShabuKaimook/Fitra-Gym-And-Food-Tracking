// Whether a sidebar section's pages (Gym's) were left open or folded with its V. Only this browser remembers it.
const key = (to: string) => `fitra.sidebar${to}`

/** undefined: its V hasn't been used, so it opens and folds on its own. */
export const savedFold = (to: string): boolean | undefined => {
  try {
    const saved = localStorage.getItem(key(to))
    return saved === null ? undefined : saved === "open"
  } catch {
    return undefined
  }
}

export const saveFold = (to: string, open: boolean | undefined) => {
  try {
    if (open === undefined) localStorage.removeItem(key(to))
    else localStorage.setItem(key(to), open ? "open" : "folded")
  } catch {
    // Private mode or storage off: it lasts until the next reload.
  }
}
