import { useEffect } from "react"

const SCROLL_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"])

// Whether something between the target and its scroll area (both included) still has room to scroll that way. A
// drag that nothing there can take would scroll the page instead: overscroll-behavior only holds a box that
// overflows.
const hasRoom = (target: Element, area: Element, dx: number, dy: number) => {
  const sideways = Math.abs(dx) > Math.abs(dy)
  for (let el: Element | null = target; el; el = el === area ? null : el.parentElement) {
    const style = getComputedStyle(el)
    if (!/auto|scroll/.test(sideways ? style.overflowX : style.overflowY)) continue
    const at = sideways ? el.scrollLeft : el.scrollTop
    const max = sideways ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
    // 1px of slack: zoomed screens leave the end a fraction short.
    if ((sideways ? dx : dy) < 0 ? at > 0 : at < max - 1) return true
  }
  return false
}

// Stops the page behind an open <dialog> from scrolling by cancelling the inputs that scroll it:
// wheel/trackpad, finger drags (iOS, including panning while the keyboard is up) and scroll keys.
// No styles change, so the layout never moves. Don't use overflow: hidden (Firefox drops the sticky
// sidebar and top bar) or position: fixed on the body (breaks sticky everywhere).
// iOS still scrolls the page itself, to make room for the keyboard, and leaves it there: so once the dialog
// closes, the page goes back to where it was.
// Watches the DOM, so every dialog is covered without each one opting in.
export const useModalScrollLock = () => {
  useEffect(() => {
    let locked = false
    let opened = { path: "", top: 0 }
    const sync = () => {
      const open = document.querySelector("dialog[open]") !== null
      if (open === locked) return
      locked = open
      if (open) opened = { path: location.pathname, top: window.scrollY }
      // Not after moving to another page, which starts at its own place.
      else if (location.pathname === opened.path) window.scrollTo(0, opened.top)
    }

    // A list that scrolls inside an open dialog marks itself data-scroll-area (e.g. the exercise picker);
    // drags and wheel there still scroll it, as far as it goes.
    // dx, dy: how far the list is being asked to scroll (positive = towards its end).
    const block = (e: Event, dx: number, dy: number) => {
      if (!locked) return
      const target = e.target instanceof Element ? e.target : null
      const area = target?.closest("dialog[open] [data-scroll-area]")
      if (!target || !area || !hasRoom(target, area, dx, dy)) e.preventDefault()
    }
    const blockWheel = (e: WheelEvent) => block(e, e.deltaX, e.deltaY)
    // Where the finger was, to tell which way it's dragging.
    let finger = { x: 0, y: 0 }
    const follow = (e: TouchEvent) => {
      finger = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
    const blockDrag = (e: TouchEvent) => {
      const { x, y } = finger
      follow(e)
      block(e, x - finger.x, y - finger.y)
    }
    const blockKeys = (e: KeyboardEvent) => {
      const el = e.target instanceof HTMLElement ? e.target : null
      // Fields use these keys themselves, and Space presses a focused button.
      const ownsKey =
        el?.matches("input, textarea, select, [contenteditable]") || (e.key === " " && el?.matches("button"))
      if (locked && !ownsKey && SCROLL_KEYS.has(e.key)) e.preventDefault()
    }

    // childList too: a dialog can be unmounted while still open.
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] })
    // passive: false, or the browser ignores preventDefault on these.
    document.addEventListener("wheel", blockWheel, { passive: false })
    document.addEventListener("touchstart", follow, { passive: true })
    document.addEventListener("touchmove", blockDrag, { passive: false })
    document.addEventListener("keydown", blockKeys)
    return () => {
      observer.disconnect()
      document.removeEventListener("wheel", blockWheel)
      document.removeEventListener("touchstart", follow)
      document.removeEventListener("touchmove", blockDrag)
      document.removeEventListener("keydown", blockKeys)
    }
  }, [])
}
