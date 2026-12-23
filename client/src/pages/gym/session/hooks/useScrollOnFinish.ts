import { EXERCISE_STATUS } from "@/constants/exercise"
import { useEffect, useRef } from "react"
import { scrollIntoViewSmooth } from "../utils/scrollIntoViewSmooth"
import { exerciseStatus, type SessionState } from "../utils/sessionHelper"

/**
 * When an exercise is finished or skipped, scrolls to the one that's next. Returns the phone list's ref: its
 * cards are in the same order as the exercises.
 */
export const useScrollOnFinish = ({ exercises, current }: SessionState) => {
  const phoneList = useRef<HTMLDivElement>(null)
  const closed = exercises.filter((ex) => exerciseStatus(ex) !== EXERCISE_STATUS.todo).length
  const before = useRef(closed)

  useEffect(() => {
    const more = closed > before.current
    before.current = closed
    if (!more) return
    // A frame later: closing the set pop-up first puts the page back where it was.
    requestAnimationFrame(() => {
      // Both layouts are in the page; only one of them is on screen.
      const cards = [phoneList.current?.children[current], document.getElementById(`exercise-${current}`)]
      scrollIntoViewSmooth(cards.find((el) => el?.getClientRects().length))
    })
  }, [closed, current])

  return phoneList
}
