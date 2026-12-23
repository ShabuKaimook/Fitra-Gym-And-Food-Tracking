import { InfoTip } from "@/components/InfoTip"
import type { WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { exercisesVolume } from "@/utils/volume"
import { Dumbbell } from "lucide-react"
import type { ReactNode } from "react"
import { fullNumber, planLines, volumeNote } from "../utils/historyHelper"

// The orange top: what was done, and the split and plan it came from (two lines on phones, one from lg).
export const SummaryTop = ({ workout }: { workout: WorkoutLog }) => (
  <div className="flex items-center gap-3 lg:gap-4 lg:px-2">
    <span className="grid size-12 flex-none place-items-center rounded-2xl bg-surface text-primary lg:size-13">
      <Dumbbell size={24} aria-hidden />
    </span>
    <div className="min-w-0">
      <h2 className="m-0 text-xl font-extrabold tracking-tight lg:text-2xl">{workout.name}</h2>
      <p className="m-0 text-sm font-bold">
        {planLines(workout).map((line, i) => (
          <span key={line} className="max-lg:block">
            {i > 0 && <span className="max-lg:hidden">, </span>}
            {line}
          </span>
        ))}
      </p>
    </div>
  </div>
)

type StatProps = {
  value: string
  unit?: string
  label: string
  /** After the label, e.g. an InfoTip. */
  info?: ReactNode
}

const Stat = ({ value, unit, label, info }: StatProps) => (
  <div className="flex flex-col border-line not-first:border-l not-first:pl-3.5 lg:not-first:pl-6">
    <span className="whitespace-nowrap">
      <span className="text-2xl font-extrabold tracking-tight">{value}</span>
      {unit && <span className="ml-1 text-sm font-bold text-ink-2">{unit}</span>}
    </span>
    <span className="flex items-center text-sm font-semibold text-ink-2">
      {label}
      {info}
    </span>
  </div>
)

// The day's totals: volume (the ⓘ says how it's counted), sets, time.
export const SummaryStats = ({ workout }: { workout: WorkoutLog }) => (
  <div className="grid grid-cols-[1.5fr_1fr_1fr] tabular-nums">
    <Stat
      value={fullNumber(exercisesVolume(workout.exercises))}
      label="Total volume"
      info={
        <InfoTip label="How volume is counted" side="bottom">
          {volumeNote(workout.exercises)}
        </InfoTip>
      }
    />
    <Stat value={String(workout.exercises.reduce((n, ex) => n + ex.sets.length, 0))} label="Sets" />
    <Stat value={fullNumber(workout.minutes)} unit="min" label="Time" />
  </div>
)
