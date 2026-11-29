import type { SplitDay } from "@/services/WorkoutService/types/Workout"
import { WEEKDAYS } from "@/utils/date"

// "Upper", or "Day 2" for a training day left unnamed (the 2nd training day of the week).
export const dayLabel = (days: (SplitDay | null)[], i: number) =>
  days[i]?.name.trim() || `Day ${days.slice(0, i + 1).filter(Boolean).length}`

// What a day is called before its name: the weekday ("Mon") on a fixed split, its place ("Day 2") on a
// flexible one, where there are no weekdays.
export const dayTag = (days: (SplitDay | null)[], i: number, flexible: boolean) =>
  flexible ? `Day ${days.slice(0, i + 1).filter(Boolean).length}` : WEEKDAYS[i]

// Its name beside the tag, or nothing when that would just repeat the tag (an unnamed day on a flexible split).
export const dayName = (days: (SplitDay | null)[], i: number, flexible: boolean) => {
  const label = dayLabel(days, i)
  return label === dayTag(days, i, flexible) ? "" : label
}

// "Mon, Upper", "Day 2, Lower" or just "Day 2".
export const dayTitle = (days: (SplitDay | null)[], i: number, flexible: boolean) =>
  [dayTag(days, i, flexible), dayName(days, i, flexible)].filter(Boolean).join(", ")

// Where N fixed training days go by default, spread over the week: 3 → Mon, Wed, Fri.
export const SPREAD: number[][] = [
  [],
  [0],
  [0, 3],
  [0, 2, 4],
  [0, 1, 3, 4],
  [0, 1, 2, 3, 4],
  [0, 1, 2, 3, 4, 5],
  [0, 1, 2, 3, 4, 5, 6],
]
