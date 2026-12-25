import { InfoGroup } from "@/components/InfoGroup"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { InfoTip } from "@/components/InfoTip"
import type { WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { exercisesVolume } from "@/utils/volume"
import { Dumbbell } from "lucide-react"
import { fullNumber, planLine, volumeNote } from "../utils/historyHelper"

// The orange top: what was done, and the plan it came from.
export const SummaryTop = ({ workout }: { workout: WorkoutLog }) => (
  <div className="flex items-center gap-3 lg:gap-4 lg:px-2">
    <span className="grid size-12 flex-none place-items-center rounded-2xl bg-surface text-primary lg:size-13">
      <Dumbbell size={24} aria-hidden />
    </span>
    <div className="min-w-0">
      <h2 className="m-0 text-xl font-extrabold tracking-tight lg:text-2xl">{workout.name}</h2>
      <p className="m-0 text-sm font-bold">{planLine(workout)}</p>
    </div>
  </div>
)

// The day's totals: volume (the ⓘ says how it's counted), sets, time.
export const SummaryStats = ({ workout }: { workout: WorkoutLog }) => (
  <InfoGroup label="Totals" className="grid-cols-[1.5fr_1fr_1fr]">
    <InfoItem
      value={fullNumber(exercisesVolume(workout.exercises))}
      label="Total volume"
      info={
        <InfoTip label="How volume is counted" side="bottom">
          {volumeNote(workout.exercises)}
        </InfoTip>
      }
    />
    <InfoItem value={String(workout.exercises.reduce((n, ex) => n + ex.sets.length, 0))} label="Sets" />
    <InfoItem value={fullNumber(workout.minutes)} unit="min" label="Time" />
  </InfoGroup>
)
