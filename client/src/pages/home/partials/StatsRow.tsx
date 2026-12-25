import { Card } from "@/components/Card"
import { InfoGroup } from "@/components/InfoGroup"
import type { DailyWater } from "@/services/FoodService/types/Food"
import type { DailyActivity, DailySleep } from "@/services/HealthService/types/Health"
import type { Loadable } from "@/types/Loadable"
import { Bike, Droplets, Footprints, Moon } from "lucide-react"
import { useSetCardio, useSetSteps } from "@/hooks/queries/useActivity"
import { useSetSleep } from "@/hooks/queries/useSleep"
import { useSetWater } from "@/hooks/queries/useWater"
import { MetricTile } from "./MetricTile"

type Props = {
  date: Date
  activity: Loadable<DailyActivity | null>
  water: Loadable<DailyWater | null>
  sleep: Loadable<DailySleep | null>
}

const formatSleep = (min: number) => `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`

// Steps, water, sleep (hours and quality) and cardio in one card. null data → an add button.
export const StatsRow = ({ date, activity, water, sleep }: Props) => {
  const act = activity.data
  const wat = water.data
  const slp = sleep.data
  const setSteps = useSetSteps(date)
  const setWater = useSetWater(date)
  const setSleep = useSetSleep(date)
  const setCardio = useSetCardio(date)

  return (
    <Card as="section" aria-label="Activity" className="min-w-0 p-0 [grid-area:stats] lg:[grid-area:auto]">
      <InfoGroup>
        <MetricTile
          loading={activity.isPending}
          label="Steps"
          icon={Footprints}
          tone="activity"
          value={act ? act.steps.toLocaleString() : null}
          unit={act ? `/ ${act.stepsTarget.toLocaleString()}` : undefined}
          progress={act ? { value: act.steps, max: act.stepsTarget } : undefined}
          addLabel="Add steps"
          edit={{
            title: "Edit steps",
            rows: [[{ name: "steps", label: "Steps", max: 100000 }]],
            initial: act ? { steps: String(act.steps) } : undefined,
            saving: setSteps.isPending,
            save: (v) => setSteps.mutateAsync(v.steps),
          }}
        />
        <MetricTile
          loading={water.isPending}
          label="Water"
          icon={Droplets}
          tone="water"
          value={wat ? wat.liters.toFixed(1) : null}
          unit={wat ? `/ ${wat.target} L` : undefined}
          progress={wat ? { value: wat.liters, max: wat.target } : undefined}
          addLabel="Add water"
          edit={{
            title: "Edit water",
            rows: [[{ name: "liters", label: "Water", unit: "L", max: 10, step: 0.01 }]],
            initial: wat ? { liters: String(wat.liters) } : undefined,
            saving: setWater.isPending,
            save: (v) => setWater.mutateAsync(v.liters),
          }}
        />
        <MetricTile
          loading={sleep.isPending}
          label="Sleep"
          icon={Moon}
          tone="sleep"
          value={slp ? formatSleep(slp.minutes) : null}
          unit={slp ? `/ ${formatSleep(slp.target)}` : undefined}
          detail={slp ? `Quality ${slp.quality === null ? "–" : `${slp.quality}/10`}` : undefined}
          progress={slp ? { value: slp.minutes, max: slp.target } : undefined}
          addLabel="Add sleep"
          edit={{
            title: "Edit sleep",
            rows: [
              [
                { name: "hours", label: "Hours", unit: "h", max: 24 },
                { name: "minutes", label: "Minutes", unit: "m", max: 59 },
              ],
              [{ name: "quality", label: "Quality", unit: "/ 10", min: 1, max: 10 }],
            ],
            initial: slp
              ? {
                  hours: String(Math.floor(slp.minutes / 60)),
                  minutes: String(slp.minutes % 60),
                  ...(slp.quality !== null && { quality: String(slp.quality) }),
                }
              : undefined,
            saving: setSleep.isPending,
            save: (v) => setSleep.mutateAsync({ minutes: v.hours * 60 + v.minutes, quality: v.quality }),
          }}
        />
        <MetricTile
          loading={activity.isPending}
          label="Cardio"
          icon={Bike}
          tone="activity"
          value={act?.cardioMinutes != null ? String(act.cardioMinutes) : null}
          unit="min"
          addLabel="Add cardio"
          edit={{
            title: "Edit cardio",
            rows: [[{ name: "minutes", label: "Cardio", unit: "min", max: 1440 }]],
            initial: act?.cardioMinutes != null ? { minutes: String(act.cardioMinutes) } : undefined,
            saving: setCardio.isPending,
            save: (v) => setCardio.mutateAsync(v.minutes),
          }}
        />
      </InfoGroup>
    </Card>
  )
}
