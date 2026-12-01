import { Card } from "@/components/Card"
import { IconButton } from "@/components/IconButton"
import { pageInfo, type OnChangeFn, type PaginationState } from "@/hooks/usePagination"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

type Props = {
  /** From usePagination(): which page shows, and how to move. */
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
  /** Every row, not just this page's: the list's length, or the count the API sends. */
  total: number
  /** Names the pages for screen readers, e.g. "Up next". */
  label: string
  /** This page's rows (paginate(rows, pagination) on the client): a list, a table, cards… */
  children: ReactNode
  /** Classes on the body around children; default px-4 py-1 (a list of rows). */
  bodyClassName?: string
  className?: string
}

// A card whose content comes a page at a time, with "6–10 of 23" and ‹ 2 / 5 › underneath. Holds any
// content: a ListItem list, a table, a grid of cards. With one page the footer goes and it's a plain card.
export const PaginatedCard = ({
  pagination,
  onPaginationChange,
  total,
  label,
  children,
  bodyClassName = "px-4 py-1",
  className,
}: Props) => {
  const { pageIndex, pageCount, from, to } = pageInfo(total, pagination)
  const go = (index: number) => onPaginationChange((p) => ({ ...p, pageIndex: index }))
  return (
    <Card className={cn("overflow-hidden p-0", className)}>
      <div className={bodyClassName}>{children}</div>
      {pageCount > 1 && (
        <nav
          aria-label={`${label} pages`}
          className="flex items-center gap-2 border-t border-line-soft py-1.5 pr-1.5 pl-4"
        >
          <span className="flex-1 text-xs text-ink-2 tabular-nums">
            {from}–{to} of {total}
          </span>
          <IconButton label="Previous page" disabled={pageIndex === 0} onClick={() => go(pageIndex - 1)}>
            <ChevronLeft size={18} aria-hidden />
          </IconButton>
          <span className="min-w-10 text-center text-sm font-bold tabular-nums" aria-live="polite">
            <span className="sr-only">Page </span>
            {pageIndex + 1}
            <span className="text-ink-3"> / {pageCount}</span>
          </span>
          <IconButton label="Next page" disabled={pageIndex === pageCount - 1} onClick={() => go(pageIndex + 1)}>
            <ChevronRight size={18} aria-hidden />
          </IconButton>
        </nav>
      )}
    </Card>
  )
}
