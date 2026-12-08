import { Card } from "@/components/Card"
import { DayTabs } from "@/components/DayTabs"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { useExercises, useSplit } from "@/hooks/queries/useGym"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { formatRest } from "@/utils/date"
import { Timer } from "lucide-react"
import { useMemo, useState } from "react"
import { daysForWeek, planTarget } from "../../plan"

// PC table columns: exercise, sets, reps, start weight, rest.
const COLUMNS = "lg:grid-cols-[minmax(0,1fr)_5rem_6rem_8rem_5rem]"

// Each training day's exercises with their starting sets, reps, weight and rest, read-only (Edit changes
// them). Opens on today's workout while the plan runs, else its first day.
export const PlanTargets = ({ plan }: { plan: TrainingPlan }) => {
  const days = daysForWeek(plan, Math.max(1, plan.currentWeek))
  const split = useSplit(plan.splitId).data
  const exercises = useExercises()
  const byId = useMemo(() => new Map(exercises.data?.map((e) => [e.id, e])), [exercises.data])
  const today = (new Date().getDay() + 6) % 7
  const first = plan.status === "active" && days[today] ? today : days.findIndex(Boolean)
  const [selected, setSelected] = useState(first)
  const day = days[selected]
  const rest = plan.setup?.rest.seconds ?? 90

  return (
    <section aria-labelledby="targets-title" className="flex min-w-0 flex-col gap-2.5">
      <h2 id="targets-title" className="m-0 type-card-title font-extrabold">
        Targets
      </h2>
      <Card className="flex min-w-0 flex-col gap-2 p-4">
        <DayTabs days={days} selected={selected} onSelect={setSelected} flexible={split?.schedule === "flexible"} />
        {!day || day.exerciseIds.length === 0 ? (
          <p className="m-0 py-6 text-center text-sm text-ink-2">No exercises on this day</p>
        ) : (
          <div role="table" aria-label="Targets">
            {/* PC: a table with column headings. Phones: rows with the targets as one line under the name. */}
            <div
              role="row"
              className={`grid gap-4 border-b border-line-soft pb-2 text-xs font-bold text-ink-2 max-lg:hidden ${COLUMNS}`}
            >
              <span role="columnheader">Exercise</span>
              <span role="columnheader">Sets</span>
              <span role="columnheader">Reps</span>
              <span role="columnheader">Start weight</span>
              <span role="columnheader">Rest</span>
            </div>
            {day.exerciseIds.map((id) => {
              const ex = byId.get(id)
              const t = planTarget(plan, selected, id)
              const unit = ex?.weightUnit
              const weight =
                t.startWeight === null || !unit
                  ? null
                  : unit === "level"
                    ? `Level ${t.startWeight}`
                    : `${t.startWeight} ${unit}`
              const restText = formatRest(t.restSeconds ?? rest)
              return (
                <div
                  key={id}
                  role="row"
                  className={`flex items-center gap-3 border-b border-line-soft py-2.5 last:border-b-0 lg:grid lg:gap-4 ${COLUMNS}`}
                >
                  <span role="cell" className="flex min-w-0 flex-1 items-center gap-3">
                    <ExerciseThumb src={ex?.photo} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate type-card-title font-extrabold">{ex?.name ?? id}</span>
                      <span className="truncate text-xs text-ink-2 lg:hidden">
                        {t.sets} × {t.repsMin}–{t.repsMax}
                        {weight && ` · ${weight}`}
                      </span>
                    </span>
                  </span>
                  <span role="cell" className="font-bold tabular-nums max-lg:hidden">
                    {t.sets}
                  </span>
                  <span role="cell" className="font-bold tabular-nums max-lg:hidden">
                    {t.repsMin}–{t.repsMax}
                  </span>
                  <span role="cell" className={`tabular-nums max-lg:hidden ${weight ? "font-bold" : "text-ink-3"}`}>
                    {weight ?? "Not set"}
                  </span>
                  <span role="cell" className="flex-none">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-2 tabular-nums lg:bg-transparent lg:px-0 lg:text-base lg:text-ink">
                      <Timer size={12} aria-hidden className="lg:hidden" />
                      {restText}
                      <span className="sr-only"> rest</span>
                    </span>
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </section>
  )
}
