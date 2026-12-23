import type { SetRecord } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { rirLabel, setLabel } from "../utils/historyHelper"

type Props = {
  /** 1-based, as shown. */
  n: number
  set: SetRecord
  /** Show its RIR, or that it has none. */
  rir: boolean
  /** Numbers beside the ring, not under it. */
  row?: boolean
}

// One set done, like the workout session's: an orange ring with its number, then "60 × 10" and "2 RIR".
export const SetRing = ({ n, set, rir, row = false }: Props) => (
  <li className={cn("flex items-center tabular-nums", row ? "gap-2.5" : "flex-col gap-2 text-center")}>
    <span className="grid size-10 flex-none place-items-center rounded-full border-5 border-primary text-sm font-extrabold">
      <span className="sr-only">Set </span>
      {n}
    </span>
    <span className="flex flex-col">
      <span className="text-sm font-extrabold whitespace-nowrap">{setLabel(set)}</span>
      {rir && <span className="text-xs font-semibold text-ink-2">{rirLabel(set)}</span>}
    </span>
  </li>
)
