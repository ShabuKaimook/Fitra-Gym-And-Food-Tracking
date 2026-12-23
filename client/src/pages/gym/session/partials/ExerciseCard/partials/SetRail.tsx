import { Button } from "@/components/Button"
import { InfoTip } from "@/components/InfoTip"
import { ScrollRail } from "@/components/ScrollRail"
import type { PreviousSet } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { Lock } from "lucide-react"
import { isSetLocked, type SessionExercise } from "../../../utils/sessionHelper"

type Props = {
  ex: SessionExercise
  previous: PreviousSet[] | undefined
  /** This is the exercise being done, so its picked open set reads "Now". */
  active: boolean
  onPick: (set: number) => void
}

/** "57.5 × 8", or "8 reps" when there's no weight. */
const show = (weight: string | number | null, reps: string | number) =>
  weight === null || weight === "" ? `${reps} reps` : `${weight} × ${reps}`

/** What goes after the numbers for reps in reserve: " · 1" to read, ", 1 RIR" to hear. 0 counts. */
const rirText = (rir: string | number | null | undefined) =>
  rir === null || rir === undefined || rir === ""
    ? { seen: "", heard: "" }
    : { seen: ` · ${rir}`, heard: `, ${rir} RIR` }

// The exercise's sets side by side, like Home's week strip: an orange ring is a logged set, the grey pill is
// the picked one. Under each ring, today's numbers then last session's, each with its RIR; the card's ⓘ says which
// is which. They sit in the middle of the card; about four fit on a phone, and with more the row scrolls (swipe or arrows) and follows
// the picked set.
export const SetRail = ({ ex, previous, active, onPick }: Props) => {
  // Name the two rows of numbers once; each set's own label says it for screen readers.
  const labels = (
    <div className="flex flex-col text-xs font-bold" aria-hidden>
      <span className="leading-5">Today</span>
      <span className="text-ink-2">Last</span>
    </div>
  )

  return (
    <ScrollRail
      role="group"
      label={`${ex.name} sets`}
      scrollLabel="Later sets"
      beside={{ backLabel: "Earlier sets", under: labels }}
      watch={ex.sets.length}
      current={ex.picked}
      rowClassName={cn("overscroll-x-contain sm:gap-4", ex.sets.length <= 3 && "gap-1.5")}
    >
      {ex.sets.map((set, i) => {
        const picked = i === ex.picked
        const now = picked && active && !set.done
        const p = previous?.[i]
        const lastRir = rirText(p?.rir)
        const todayRir = rirText(set.done ? set.rir : "")
        const last = p ? show(ex.unit && p.weight, p.reps) : "–"
        const today = set.done ? show(ex.unit && set.weight, set.reps) : null
        const lastSeen = last + lastRir.seen
        const lastHeard = p ? last + lastRir.heard : "none"
        const cell =
          "min-w-15.5 flex-none snap-start flex-col justify-start rounded-xl px-1 py-2 text-xs whitespace-nowrap tabular-nums first:ml-auto last:mr-auto sm:min-w-20"
        const ring = (tone: string) => (
          <span
            className={cn(
              "mb-2 grid size-10 place-items-center rounded-full border-5 bg-surface text-sm font-extrabold",
              tone,
            )}
          >
            {i + 1}
          </span>
        )
        if (isSetLocked(ex.sets, i))
          return (
            // The whole set is what you tap, not just the small lock, and the tip opens above it.
            <InfoTip
              key={i}
              label={`Set ${i + 1}, locked, last session ${lastHeard}`}
              icon={
                <>
                  {ring("border-track text-ink-3")}
                  <Lock size={14} className="my-0.75" aria-hidden />
                  <span>{lastSeen}</span>
                </>
              }
              className={cn("m-0 flex size-auto text-ink-2 before:hidden", cell)}
            >
              Log set {i} first
            </InfoTip>
          )
        return (
          <Button
            key={i}
            variant="plain"
            size="none"
            aria-pressed={picked}
            aria-label={`Set ${i + 1}, ${today ? `logged ${today}${todayRir.heard}` : "not logged"}, last session ${lastHeard}`}
            onClick={() => onPick(i)}
            className={cn(cell, picked && "bg-line", now ? "text-primary-ink" : "text-ink-2")}
          >
            {ring(set.done ? "border-primary text-ink" : "border-track")}
            <span className={cn("leading-5 font-extrabold", set.done && "text-ink")}>
              {today ? today + todayRir.seen : now ? "Now" : "–"}
            </span>
            <span className="text-ink-2">{lastSeen}</span>
          </Button>
        )
      })}
    </ScrollRail>
  )
}
