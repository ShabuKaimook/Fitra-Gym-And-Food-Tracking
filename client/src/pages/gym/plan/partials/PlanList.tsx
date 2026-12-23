import { PaginatedCard } from "@/components/PaginatedCard"
import { pageInfo, paginate, usePagination } from "@/hooks/usePagination"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { SearchX } from "lucide-react"
import { useState } from "react"
import { PlanRow } from "./PlanRow"

type Props = {
  label: string
  plans: TrainingPlan[]
  library: Map<string, Exercise>
  /** Shown like a not-found page inside the card when there are no plans. */
  empty: { title: string; description: string }
  /** A plan to open with, on its page of the list. */
  openId?: string
  onShare: (plan: TrainingPlan) => void
}

const PAGE_SIZE = 5

// Plans in one card, 5 a page with ‹ 1 / 2 › under them (PaginatedCard), one open at a time; or a not-found style
// message when there are none.
export const PlanList = ({ label, plans, library, empty, openId, onShare }: Props) => {
  const opened = plans.findIndex((p) => p.id === openId)
  const { pagination, onPaginationChange } = usePagination({
    pageSize: PAGE_SIZE,
    initialPage: Math.max(0, Math.floor(opened / PAGE_SIZE)),
  })
  const [open, setOpen] = useState(openId)
  const card = { pagination, onPaginationChange, total: plans.length, label }

  if (plans.length === 0)
    return (
      <PaginatedCard {...card} bodyClassName="flex flex-col items-center gap-3 px-4 py-8 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-primary-50 text-primary" aria-hidden>
          <SearchX size={24} />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-base font-extrabold tracking-tight">{empty.title}</h3>
          <p className="m-0 type-body text-ink-2">{empty.description}</p>
        </div>
      </PaginatedCard>
    )
  return (
    <PaginatedCard {...card} bodyClassName="p-0">
      {/* key: another page's rows are other plans. */}
      <ul key={pageInfo(plans.length, pagination).pageIndex} className="m-0 list-none p-0">
        {paginate(plans, pagination).map((p) => (
          <PlanRow
            key={p.id}
            plan={p}
            library={library}
            open={open === p.id}
            onToggle={() => setOpen(open === p.id ? undefined : p.id)}
            onShare={() => onShare(p)}
          />
        ))}
      </ul>
    </PaginatedCard>
  )
}
