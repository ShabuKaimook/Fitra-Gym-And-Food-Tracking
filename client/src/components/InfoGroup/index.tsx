import { cn } from "cn"
import { Children, type ReactNode } from "react"
import { InfoLayoutContext, type InfoLayout } from "./context"

type Props = {
  layout?: InfoLayout
  /** Names the group for screen readers, e.g. "Activity". */
  label?: string
  /** InfoItems. */
  children: ReactNode
  /** e.g. grid-cols-[1.5fr_1fr_1fr] for uneven columns. */
  className?: string
}

const LOOK = {
  // Up to 3: one line of columns, "|" between them. The parent sets the padding.
  line: "grid auto-cols-fr grid-flow-col *:not-first:border-l *:not-first:pl-3.5 *:not-last:pr-2.5 lg:*:not-first:pl-6 lg:*:not-last:pr-6",
  // More: two a row below lg, "|" and "–" between them, then one line. It runs to the parent's edges, so give that
  // no padding. Every item draws its left and top line; the outer ones are pulled out of view.
  wrap: "grid grid-cols-2 overflow-hidden *:-ml-px *:border-l *:px-4 max-lg:*:-mt-px max-lg:*:border-t max-lg:*:py-3.5 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:py-4 lg:*:px-5",
  // The parent sets the padding.
  rows: "flex flex-col *:not-first:border-t",
}

// Several facts in one card, with thin lines between them. Put it in a Card or a half of a TwoToneCard. Any number of
// InfoItems; columns or rows, the items are written the same.
export const InfoGroup = ({ layout = "columns", label, children, className }: Props) => {
  const look = layout === "rows" ? "rows" : Children.toArray(children).length > 3 ? "wrap" : "line"
  return (
    <InfoLayoutContext value={layout}>
      <ul aria-label={label} className={cn("m-0 list-none p-0 tabular-nums *:border-line", LOOK[look], className)}>
        {children}
      </ul>
    </InfoLayoutContext>
  )
}
