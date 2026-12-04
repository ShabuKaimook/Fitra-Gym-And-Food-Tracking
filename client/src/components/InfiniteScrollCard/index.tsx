import { Card } from "@/components/Card"
import { Spinner } from "@/components/Spinner"
import { cn } from "cn"
import { useEffect, useRef, type ReactNode } from "react"

type Props = {
  /** The rows loaded so far: a list, a grid of cards… */
  children: ReactNode
  /** Another page is waiting on the server (useInfiniteQuery's hasNextPage). */
  hasMore: boolean
  /** A page is on its way (isFetchingNextPage); no new load starts meanwhile. */
  loadingMore: boolean
  /** Fetch the next page (fetchNextPage). */
  onLoadMore: () => void
  /** Classes on the card; it scrolls inside its own height, so give it one (flex-1 min-h-0, a fixed height…). */
  className?: string
}

// How far before the bottom the next page starts loading, so it is usually there by the time you arrive.
const LOAD_AHEAD = "200px"

// A card whose content grows as you scroll: the next page loads when the bottom comes into view. Only the
// card scrolls, so the page around it stays put. Holds any content; with nothing more to load it's a plain
// scrolling card.
export const InfiniteScrollCard = ({ children, hasMore, loadingMore, onLoadMore, className }: Props) => {
  const scroller = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)

  // Watches the marker under the last row. A new observer reports at once, so when a page is too short
  // to fill the card (marker still in view) the next one loads without waiting for a scroll.
  useEffect(() => {
    if (!hasMore || loadingMore || !end.current) return
    const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && onLoadMore(), {
      root: scroller.current,
      rootMargin: `0px 0px ${LOAD_AHEAD} 0px`,
    })
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, onLoadMore])

  return (
    <Card className={cn("flex min-h-0 flex-col overflow-hidden p-1.5", className)}>
      {/* relative: sr-only labels inside rows are absolutely positioned and would escape this box otherwise. */}
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
        {hasMore && (
          <div ref={end} className="grid h-12 place-items-center">
            {loadingMore && <Spinner className="size-6 text-primary" label="Loading more" />}
          </div>
        )}
      </div>
    </Card>
  )
}
