import { FadeScroll } from "@/components/FadeScroll"
import { TabBar, type TabItem } from "@/components/TabBar"
import { TabsContent } from "@/components/ui/tabs"
import { countOf, groupDays, targetLabel } from "@/pages/gym/plan/plan"
import type { Exercise, PlanDay } from "@/services/WorkoutService/types/Workout"
import { Check } from "lucide-react"
import { useState } from "react"

type View = "days" | "exercises"
const VIEWS: TabItem<View>[] = [
  { value: "days", label: "Days" },
  { value: "exercises", label: "Exercises" },
]

/** "✓ Done": a day with a workout logged this week. */
export const DoneMark = ({ className = "text-primary-ink [&_svg]:text-primary" }: { className?: string }) => (
  <span className={`inline-flex flex-none items-center gap-1 text-xs font-extrabold ${className}`}>
    <Check size={15} aria-hidden />
    Done
  </span>
)

type Props = {
  /** Beside the switch: "This week", or "Workouts" on a plan that isn't running. */
  title: string
  days: PlanDay[]
  /** Days (from 1) done this week. */
  done?: Set<number>
  library: Map<string, Exercise>
}

// A plan's days two ways: Days, a line each, or Exercises, every different day's exercises in an area that scrolls.
export const PlanDays = ({ title, days, done, library }: Props) => {
  const [view, setView] = useState<View>("days")
  return (
    <TabBar
      label={`Show ${title.toLowerCase()} as`}
      variant="segment"
      title={title}
      items={VIEWS}
      value={view}
      onValueChange={setView}
      className="gap-3"
    >
      <TabsContent value="days">
        <ol className="m-0 list-none rounded-2xl bg-surface-2 px-3.5 py-0.5">
          {days.map((d, i) => (
            <li key={i} className="flex min-h-12 items-center gap-2.5 border-b border-line last:border-b-0">
              <span className="w-11.5 flex-none font-bold text-ink-2">Day {i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-extrabold">{d.name}</span>
              {done?.has(i + 1) ? (
                <DoneMark />
              ) : (
                <span className="flex-none text-xs font-semibold text-ink-2">
                  {countOf(d.exercises.length, "exercise")}
                </span>
              )}
            </li>
          ))}
        </ol>
      </TabsContent>
      <TabsContent value="exercises">
        <FadeScroll label="Exercises" className="-mr-2 max-h-75 pr-2">
          <div className="flex flex-col gap-5">
            {groupDays(days).map(({ day, numbers }) => (
              <section key={numbers[0]} aria-label={day.name || `Day ${numbers[0]}`}>
                <div className="flex items-center gap-2 pb-1">
                  <h4 className="m-0 min-w-0 flex-1 truncate text-base font-extrabold tracking-tight">
                    {day.name || `Day ${numbers[0]}`}
                  </h4>
                  <span className="flex-none text-xs font-semibold text-ink-2">Day {numbers.join(", ")}</span>
                </div>
                <ul className="m-0 list-none p-0">
                  {day.exercises.map((t) => {
                    const exercise = library.get(t.exerciseId)
                    return (
                      <li
                        key={t.exerciseId}
                        className="flex min-h-9.5 items-center gap-2 border-b border-line-soft last:border-b-0"
                      >
                        <span className="min-w-0 flex-1 truncate font-bold">{exercise?.name ?? t.exerciseId}</span>
                        <span className="flex-none text-xs font-semibold text-ink-2 tabular-nums">
                          {targetLabel(t, exercise)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </FadeScroll>
      </TabsContent>
    </TabBar>
  )
}
