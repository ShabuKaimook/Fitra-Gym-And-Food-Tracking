import { PaginatedCard } from "@/components/PaginatedCard"
import { pageInfo, paginate, usePagination } from "@/hooks/usePagination"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { SearchX } from "lucide-react"
import type { ReactNode } from "react"

type Props = {
  label: string
  rows: TrainingPlan[]
  /** Shown like a not-found page inside the card when there are no rows. */
  empty: { title: string; description: string }
  /** One row; i counts across pages (the 6th plan is 6 on page 2). */
  row: (plan: TrainingPlan, i: number) => ReactNode
}

// Rows in one card, 5 a page with ‹ 1 / 2 › under them (PaginatedCard), or a not-found style message when there are none.
export const PlanList = ({ label, rows, empty, row }: Props) => {
  const { pagination, onPaginationChange } = usePagination({ pageSize: 5 })
  if (rows.length === 0)
    return (
      <PaginatedCard
        pagination={pagination}
        onPaginationChange={onPaginationChange}
        total={0}
        label={label}
        bodyClassName="flex flex-col items-center gap-3 px-4 py-8 text-center"
      >
        <span className="grid size-14 place-items-center rounded-full bg-primary-50 text-primary" aria-hidden>
          <SearchX size={24} />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-base font-extrabold tracking-tight">{empty.title}</h3>
          <p className="m-0 type-body text-ink-2">{empty.description}</p>
        </div>
      </PaginatedCard>
    )
  const first = pageInfo(rows.length, pagination).pageIndex * pagination.pageSize
  return (
    <PaginatedCard pagination={pagination} onPaginationChange={onPaginationChange} total={rows.length} label={label}>
      <ul className="m-0 list-none p-0">{paginate(rows, pagination).map((p, i) => row(p, first + i))}</ul>
    </PaginatedCard>
  )
}
