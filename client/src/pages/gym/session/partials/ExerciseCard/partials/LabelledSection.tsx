import { cn } from "cn"
import type { ReactNode } from "react"

type Props = {
  /** 0-based. ExerciseList scrolls to the id made from it. */
  index: number
  name: string
  /** Orange tag: the exercise being done. */
  active: boolean
  children: ReactNode
}

// The wide screen's exercise: its number and name on a line, then whatever it holds.
export const LabelledSection = ({ index, name, active, children }: Props) => (
  <section id={`exercise-${index}`} aria-label={name} className="flex scroll-mt-20 flex-col gap-3 py-3">
    <div className="flex items-center gap-3">
      <h2
        className={cn(
          "m-0 min-w-0 rounded-3xl px-4 py-1.5 text-base font-extrabold",
          active ? "bg-primary text-on-primary" : "bg-ink-2 text-surface",
        )}
      >
        {index + 1}&ensp;{name}
      </h2>
      <span className="h-0.5 min-w-4 flex-1 bg-line" aria-hidden />
    </div>
    {children}
  </section>
)
