import { useEffect, useState } from "react"

// The time now (epoch ms), updated every second, so timers redraw. Timers work out what to show from
// timestamps, not by counting ticks, so they stay right after the phone sleeps or the tab is in the background.
export const useNow = () => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}
