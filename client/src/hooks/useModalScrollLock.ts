import { useEffect } from "react"

const SCROLL_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"])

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
    // drags and wheel there still scroll it. Give it overscroll-contain so its end doesn't pull the page.
    const block = (e: Event) => {
      const inScrollArea = e.target instanceof Element && e.target.closest("dialog[open] [data-scroll-area]")
      if (locked && !inScrollArea) e.preventDefault()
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
    document.addEventListener("wheel", block, { passive: false })
    document.addEventListener("touchmove", block, { passive: false })
    document.addEventListener("keydown", blockKeys)
    return () => {
      observer.disconnect()
      document.removeEventListener("wheel", block)
      document.removeEventListener("touchmove", block)
      document.removeEventListener("keydown", blockKeys)
    }
  }, [])
}
