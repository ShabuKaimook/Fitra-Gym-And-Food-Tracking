import { Button } from "@/components/Button"
import { ProgressBar } from "@/components/ProgressBar"
import { cn } from "cn"
import type { Dispatch } from "react"
import { formatClock, restLeft, type Rest, type SessionAction } from "../utils/sessionHelper"

type Props = { rest: Rest; now: number; dispatch: Dispatch<SessionAction>; className?: string }

// The rest timer after a set: time left, a bar that empties, and −15 / +15 / Skip.
export const RestCard = ({ rest, now, dispatch, className }: Props) => {
  const left = restLeft(rest, now)
  return (
    <section
      aria-label="Rest timer"
      className={cn("flex flex-col gap-2 rounded-3xl border border-primary-100 bg-primary-50 p-4", className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div>
          <div className="text-xs font-bold whitespace-nowrap text-primary-ink">
            Rest, plan {formatClock(rest.planSeconds)}
          </div>
          {/* Announced only when it ends, not every second. */}
          <div className="text-3xl leading-9 font-extrabold tracking-tight tabular-nums" aria-hidden>
            {formatClock(left)}
          </div>
          <span className="sr-only" aria-live="polite">
            {left === 0 ? "Rest over" : ""}
          </span>
        </div>
        <div className="flex gap-1.5">
          <Button variant="inverse" size="sm" onClick={() => dispatch({ type: "restAdjust", seconds: -15, now })}>
            −15
          </Button>
          <Button variant="inverse" size="sm" onClick={() => dispatch({ type: "restAdjust", seconds: 15, now })}>
            +15
          </Button>
          <Button variant="inverse" size="sm" onClick={() => dispatch({ type: "restSkip" })}>
            Skip
          </Button>
        </div>
      </div>
      <ProgressBar value={left} max={rest.seconds} color="var(--color-primary)" trackColor="var(--color-surface)" />
    </section>
  )
}
