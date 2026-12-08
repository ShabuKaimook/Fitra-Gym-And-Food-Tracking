import { Card } from "@/components/Card"
import { dayLabel } from "@/pages/gym/split/split"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { WEEKDAYS } from "@/utils/date"
import { daysForWeek } from "../../plan"

// The running week, Mon … Sun: each day's workout or Rest, today in orange. Only for the active plan.
// shortcut: no ticks for days already trained; show them once sessions are tied to plan days.
export const ThisWeek = ({ plan }: { plan: TrainingPlan }) => {
  const days = daysForWeek(plan, plan.currentWeek)
  const today = (new Date().getDay() + 6) % 7
  return (
    <section aria-labelledby="week-title" className="flex flex-col gap-2.5">
      <h2 id="week-title" className="m-0 type-card-title font-extrabold">
        This week
      </h2>
      <Card className="grid grid-cols-7 gap-1 p-2">
        {WEEKDAYS.map((w, i) => {
          const day = days[i]
          return (
            <div
              key={w}
              aria-current={i === today ? "date" : undefined}
              className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-0.5 py-2 ${
                i === today ? "bg-primary-50 text-primary-ink" : day ? "text-ink" : "text-ink-3"
              }`}
            >
              <b className="text-sm">{w}</b>
              <small className="w-full truncate text-center text-xs font-medium">
                {day ? dayLabel(days, i) : "Rest"}
              </small>
            </div>
          )
        })}
      </Card>
    </section>
  )
}
