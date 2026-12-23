import { Button } from "@/components/Button"
import { cn } from "cn"
import { Minus, Plus } from "lucide-react"
import type { Dispatch, ReactNode } from "react"
import { formatClock, restLeft, type Rest, type RestAsk, type SessionAction } from "../utils/sessionHelper"

type Props = {
  /** Just logged a set: asks before starting. */
  ask: RestAsk | null
  /** Counting down. */
  rest: Rest | null
  now: number
  dispatch: Dispatch<SessionAction>
  className?: string
}

const button = "rounded-xl text-base"
const step = "size-11 rounded-xl bg-canvas hover:bg-line"

// Rest after a set, on one line. First it asks (Not now / Start), then it counts down with − and + (15 s each)
// and Skip. Same box for both, so nothing jumps when the rest starts.
export const RestCard = ({ ask, rest, now, dispatch, className }: Props) => {
  const box = (label: string, time: ReactNode, buttons: ReactNode) => (
    <section
      aria-label="Rest timer"
      // Wraps where it's narrow (the xl side column): the buttons go under the time.
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-3.5",
        className,
      )}
    >
      <div className="whitespace-nowrap">
        <div className="text-sm font-bold text-ink-2">{label}</div>
        {time}
      </div>
      <div className="flex gap-2">{buttons}</div>
    </section>
  )
  const clock = "text-4xl leading-9 font-extrabold tracking-tight text-ink tabular-nums"

  if (ask)
    return box(
      `Set ${ask.set + 1} logged`,
      <div className="font-bold text-ink-2">
        <span className={clock}>{formatClock(ask.seconds)}</span> rest
      </div>,
      <>
        <Button variant="outline" className={cn(button, "px-3")} onClick={() => dispatch({ type: "restSkip" })}>
          Not now
        </Button>
        <Button className={button} onClick={() => dispatch({ type: "restStart", now: Date.now() })}>
          Start
        </Button>
      </>,
    )

  if (!rest) return null
  return box(
    `Rest, ${formatClock(rest.seconds)}`,
    <div className={clock} role="timer">
      {formatClock(restLeft(rest, now))}
    </div>,
    <>
      <Button
        variant="plain"
        size="none"
        className={step}
        aria-label="15 seconds less"
        onClick={() => dispatch({ type: "restAdjust", seconds: -15, now })}
      >
        <Minus size={20} strokeWidth={3} aria-hidden />
      </Button>
      <Button
        variant="plain"
        size="none"
        className={step}
        aria-label="15 seconds more"
        onClick={() => dispatch({ type: "restAdjust", seconds: 15, now })}
      >
        <Plus size={20} strokeWidth={3} aria-hidden />
      </Button>
      <Button className={button} onClick={() => dispatch({ type: "restSkip" })}>
        Skip
      </Button>
    </>,
  )
}
