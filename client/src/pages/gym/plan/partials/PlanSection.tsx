import type { ReactNode } from "react"

type Props = {
  title: string
  count?: number
  /** On the right of the title line, e.g. New plan. */
  action?: ReactNode
  children: ReactNode
}

// A titled block on the All plans page: title, optional count, then its content.
export const PlanSection = ({ title, count, action, children }: Props) => (
  <section aria-label={title} className="flex flex-col gap-2.5">
    <div className="flex min-h-9 items-center gap-2">
      <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
      {count !== undefined && <span className="text-xs text-ink-2 tabular-nums">{count}</span>}
      {action}
    </div>
    {children}
  </section>
)
