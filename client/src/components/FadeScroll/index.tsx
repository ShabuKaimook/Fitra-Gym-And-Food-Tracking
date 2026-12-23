import { cn } from "cn"
import { useEffect, useRef, useState, type ReactNode } from "react"

type Props = {
  /** Names the area for screen readers, e.g. "Day 2 exercises". */
  label: string
  children: ReactNode
  /** Its size, e.g. "max-h-75". */
  className?: string
}

// A list that scrolls up and down inside its own area. While there is more below, the bottom fades out.
export const FadeScroll = ({ label, children, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null)
  const [end, setEnd] = useState(true)
  const update = () => {
    const el = ref.current
    if (el) setEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 4)
  }
  // Now, and whenever the area or what's in it changes size.
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(update)
    ro.observe(el)
    ro.observe(el.firstElementChild!)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      onScroll={update}
      className={cn("overflow-y-auto overscroll-auto rounded-xl focus-fade", !end && "mask-b-from-80%", className)}
    >
      <div>{children}</div>
    </div>
  )
}
