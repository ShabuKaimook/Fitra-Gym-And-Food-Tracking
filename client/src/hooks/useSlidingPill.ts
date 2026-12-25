import { animate, useMotionValue, useReducedMotion } from "motion/react"
import { useLayoutEffect, useRef } from "react"

/**
 * Slides the picked tab's background over from the last one. Render `<motion.span ref={ref} style={style}>` inside
 * the picked tab, so it always fits it. Tabs: siblings with role "tab", `relative`, a 1px border (the pill covers it).
 */
export const useSlidingPill = (selected: number) => {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(selected)
  const still = useReducedMotion()
  // The pill's edges from the picked tab's, inside its border.
  const left = useMotionValue(-1)
  const right = useMotionValue(-1)

  // Starts from where the pill was in the row, mid-slide or not. Not motion's layoutId: that goes by the screen, so
  // the pill barely moved when picking a tab also scrolled the row.
  useLayoutEffect(() => {
    const to = ref.current?.parentElement
    const from = to?.parentElement?.children[last.current] as HTMLElement | undefined
    last.current = selected
    if (!to || !from || from === to) return
    const slide = !still && from.role === "tab"
    const spring = { type: "spring", duration: 0.4, bounce: 0.15 } as const
    const shift = from.offsetLeft - to.offsetLeft
    left.jump(slide ? shift + left.get() : -1)
    right.jump(slide ? to.offsetWidth - from.offsetWidth - shift + right.get() : -1)
    if (!slide) return
    animate(left, -1, spring)
    animate(right, -1, spring)
  }, [selected, still, left, right])

  return { ref, style: { left, right } }
}
