import { Card } from "@/components/Card"
import { ProgressBar } from "@/components/ProgressBar"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import type { Dispatch } from "react"
import type { Rest, SessionAction } from "../utils/sessionHelper"
import { RestCard } from "./RestCard"

type Props = {
  /** The running rest, null when none. */
  rest: Rest | null
  now: number
  dispatch: Dispatch<SessionAction>
  /** Last time's sets for the current exercise. */
  last: PreviousSet[] | undefined
  progress: { done: number; total: number }
}

// The wide screen's right column: the rest timer, last time and sets done.
export const SessionStats = ({ rest, now, dispatch, last, progress }: Props) => (
  <div className="flex flex-col gap-3">
    {rest ? (
      <RestCard rest={rest} now={now} dispatch={dispatch} />
    ) : (
      <Card tone="muted" className="text-sm text-ink-2">
        The rest timer starts when you tick off a set.
      </Card>
    )}
    <Card tone="muted" className="flex flex-col gap-1">
      <h3 className="m-0 text-sm font-extrabold">Last time</h3>
      <p className="m-0 text-sm text-ink-2 tabular-nums">
        {last
          ? last.map((p) => (p.weight != null ? `${p.weight} × ${p.reps}` : `${p.reps} reps`)).join(", ")
          : "First time doing this one"}
      </p>
    </Card>
    <Card tone="muted" className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <h3 className="m-0 text-sm font-extrabold">Sets</h3>
        <b className="tabular-nums">
          {progress.done} / {progress.total}
        </b>
      </div>
      <ProgressBar value={progress.done} max={progress.total} color="var(--color-activity)" />
    </Card>
  </div>
)
