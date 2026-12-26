import { Card } from "@/components/Card"
import type { Macros } from "@/hooks/queries/useMacros"
import { MACROS } from "@/constants/nutrients"
import { Flame } from "lucide-react"
import { ProgressBar } from "@/components/ProgressBar"
import { ProgressRing } from "@/components/ProgressRing"
import { cardLabel, muted } from "./ui"

/** null = nothing logged that day. */
type Props = { calories: { eaten: number; target: number } | null; macros: Macros | null }

export const CaloriesCard = ({ calories, macros }: Props) => {
  return (
    <Card
      as="section"
      className="flex min-w-0 flex-col gap-2 [grid-area:cal] lg:px-5 lg:py-4 lg:[grid-area:auto]"
      aria-labelledby="calories-title"
    >
      <h2 id="calories-title" className={cardLabel}>
        <Flame size={15} aria-hidden />
        Calories and macros
      </h2>
      <div className="flex items-center gap-4 lg:gap-7">
        <ProgressRing
          className="size-28 flex-none lg:size-37.5"
          value={calories?.eaten ?? 0}
          max={calories?.target ?? 1}
          color="var(--color-primary)"
          // Nothing logged: a grey ring, so missing data doesn't look like an empty orange gauge.
          trackColor={calories ? "var(--color-primary-50)" : "var(--color-line)"}
          label={
            calories
              ? calories.target
                ? `${calories.eaten.toLocaleString()} of ${calories.target.toLocaleString()} kcal eaten`
                : `${calories.eaten.toLocaleString()} kcal eaten`
              : "No calories logged"
          }
        >
          <span className="grid place-content-center text-center">
            {calories ? (
              <>
                <div className="text-2xl leading-none font-extrabold tracking-tight tabular-nums lg:text-3xl">
                  {calories.eaten.toLocaleString()}
                </div>
                <div className={muted}>kcal</div>
                {calories.target > 0 && (
                  <div className="mt-1 text-xs text-ink-2 tabular-nums">
                    {Math.max(0, calories.target - calories.eaten).toLocaleString()} left
                  </div>
                )}
              </>
            ) : (
              <div className={`${muted} px-3 italic`}>Nothing logged</div>
            )}
          </span>
        </ProgressRing>
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 lg:gap-3">
          {MACROS.map(({ key, label, color }) => {
            const m = macros?.[key]
            return (
              <div
                key={key}
                className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 [grid-template-areas:'name_val'_'bar_bar']"
              >
                <span className="text-sm font-bold [grid-area:name]">{label}</span>
                {m ? (
                  <ProgressBar value={m.grams} max={m.target} color={color} className="[grid-area:bar]" />
                ) : (
                  // Nothing logged: an empty grey track (same grey as the empty ring), not a zero in the macro's colour.
                  <div className="h-2.5 rounded-full bg-line [grid-area:bar]" aria-hidden />
                )}
                <span
                  className={`text-right text-xs whitespace-nowrap tabular-nums [grid-area:val] ${m ? "text-ink-2" : "text-ink-3"}`}
                >
                  {m ? (
                    m.target ? (
                      `${m.grams} / ${m.target}g`
                    ) : (
                      `${m.grams}g`
                    )
                  ) : (
                    <>
                      <span aria-hidden>– g</span>
                      <span className="sr-only">not logged</span>
                    </>
                  )}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
