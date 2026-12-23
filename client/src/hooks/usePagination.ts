import { useState } from "react"

const DEFAULT_PAGE_SIZE = 10
const FIRST_PAGE = 0

// Same shapes as @tanstack/react-table's PaginationState and OnChangeFn, so this state can drive a TanStack
// table later without changes. Defined here because the project doesn't use react-table (yet).
export type PaginationState = { pageIndex: number; pageSize: number }
export type Updater<T> = T | ((current: T) => T)
export type OnChangeFn<T> = (updater: Updater<T>) => void

type Options = {
  pageSize?: number
  /** The page to start on (0-based), e.g. the one with the row a link points at. */
  initialPage?: number
  /**
   * The query the list is showing: filters, search, sort. Any serialisable value; when it changes the offset
   * no longer maps to anything, so paging returns to the first page.
   */
  resetKey?: unknown
}

/**
 * Pagination state for a list or table, paged by the API or on the client (slice it with `paginate`).
 *
 * Page 12 of the old filter is not page 12 of the new one, so a criteria change returns to the first page.
 * Reset during render, not in an effect: an effect paints the stale page first.
 */
export const usePagination = ({ pageSize = DEFAULT_PAGE_SIZE, initialPage = FIRST_PAGE, resetKey }: Options = {}) => {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: initialPage, pageSize })

  const key = JSON.stringify(resetKey ?? null)
  const [lastKey, setLastKey] = useState(key)

  if (key !== lastKey) {
    setLastKey(key)
    setPagination({ pageIndex: FIRST_PAGE, pageSize })
  }

  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    setPagination((current) => {
      const next = typeof updater === "function" ? updater(current) : updater
      // A different page size counts different pages; the offset it came with points at the wrong rows.
      return next.pageSize === current.pageSize ? next : { ...next, pageIndex: FIRST_PAGE }
    })
  }

  return { pagination, onPaginationChange }
}

/** How many pages `total` rows make, and the 1-based numbers of the first and last on this page ("11–20"). */
export const pageInfo = (total: number, { pageIndex, pageSize }: PaginationState) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const index = Math.min(Math.max(FIRST_PAGE, pageIndex), pageCount - 1)
  const from = total === 0 ? 0 : index * pageSize + 1
  return { pageIndex: index, pageCount, from, to: Math.min(total, (index + 1) * pageSize) }
}

/**
 * Client-side paging: this page's rows. A page past the end (the list got shorter) shows the last page, so
 * a delete on the last page never leaves it empty.
 */
export const paginate = <T>(rows: T[], pagination: PaginationState) => {
  const { pageIndex } = pageInfo(rows.length, pagination)
  return rows.slice(pageIndex * pagination.pageSize, (pageIndex + 1) * pagination.pageSize)
}
