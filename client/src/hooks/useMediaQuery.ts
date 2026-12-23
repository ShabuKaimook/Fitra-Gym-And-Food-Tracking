import { useCallback, useSyncExternalStore } from "react"

// Whether a media query matches, kept up to date. Prefer Tailwind's lg:/xl: classes; use this only when
// something must not be on the page at all, e.g. a component that measures its own width.
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = matchMedia(query)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches)
}
