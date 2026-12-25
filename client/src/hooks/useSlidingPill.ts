import { cubicBezier } from "motion"
import { animate } from "motion/mini"
import { useReducedMotion } from "motion/react"
import { useLayoutEffect, useRef } from "react"

const SECONDS = 0.35
const EASE = [0.3, 1.2, 0.5, 1] as const
const eased = cubicBezier(...EASE)

/**
 * Slides the picked tab's background over from the last one. Render `<span ref={ref} className="absolute
 * -inset-x-px origin-left">` inside the picked tab, so it always fits it. Tabs: siblings with role "tab",
 * `relative`, a 1px border (the pill covers it).
 *
 * Only a transform moves, on a bezier: the phone's compositor runs that by itself, so it stays smooth while the page
 * is busy and in iOS Low Power Mode, which holds anything JS moves to 30 frames a second. Safari doesn't do that for
 * motion's springs, `left` or `width`.
 */
export const useSlidingPill = (selected: number) => {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(selected)
  // The slide that ran last: where in the row it began, and when.
  const run = useRef({ x: 0, width: 0, at: -Infinity })
  const still = useReducedMotion()

  // Starts from where the pill was in the row, mid-slide or not. Not motion's layoutId: that goes by the screen, so
  // the pill barely moved when picking a tab also scrolled the row.
  useLayoutEffect(() => {
    const pill = ref.current
    const to = pill?.parentElement
    const from = to?.parentElement?.children[last.current] as HTMLElement | undefined
    last.current = selected
    if (!pill || !to || !from || from === to) return
    if (still || from.role !== "tab") {
      run.current.at = -Infinity
      return
    }
    const now = performance.now()
    const done = eased(Math.min((now - run.current.at) / 1000 / SECONDS, 1))
    const x = run.current.x + (from.offsetLeft - run.current.x) * done
    const width = run.current.width + (from.offsetWidth - run.current.width) * done
    run.current = { x, width, at: now }
    const start = `translateX(${x - to.offsetLeft}px) scaleX(${width / to.offsetWidth})`
    animate(pill, { transform: [start, "translateX(0px) scaleX(1)"] }, { duration: SECONDS, ease: [...EASE] })
  }, [selected, still])

  return ref
}
