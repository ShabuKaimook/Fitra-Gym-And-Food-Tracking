import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

export type TabItem<T extends string> = {
  value: T
  label: ReactNode
  /** Makes the tab a link: it goes to that page instead of switching a panel (the page sets `value`). */
  to?: string
}

type Props<T extends string> = {
  /** Names the tabs for screen readers, e.g. "Training days". */
  label: string
  items: TabItem<T>[]
  value: T
  /** For panel tabs; link tabs navigate on their own. */
  onValueChange?: (value: T) => void
  /** The panels (TabsContent from @/components/ui/tabs), shown under the bar. */
  children?: ReactNode
  className?: string
}

// The bar is one bordered white card holding the tabs; each tab drops its own border and background (the
// ui/tabs outline variant's), keeping the solid orange when picked. Restyled here, not in ui/tabs.
const CARD = "gap-1 rounded-2xl border border-line bg-surface p-1"
const TAB =
  "group-data-[variant=outline]/tabs-list:min-h-10 group-data-[variant=outline]/tabs-list:rounded-xl group-data-[variant=outline]/tabs-list:border-transparent group-data-[variant=outline]/tabs-list:bg-transparent"

// The app's tab bar, on shadcn's radix Tabs: bordered tabs side by side, the picked one solid orange. Two
// uses: switching panels in place (Set days / Any days, with TabsContent as children) and moving between
// sibling pages (Gym's Overview / Plans / Splits, with `to` on each item). Arrow keys move along the bar.
export const TabBar = <T extends string>({ label, items, value, onValueChange, children, className }: Props<T>) => (
  <Tabs
    value={value}
    onValueChange={(v) => onValueChange?.(v as T)}
    // Link tabs: arrows only move focus; Enter follows the link (automatic would select without navigating).
    activationMode={items.some((i) => i.to) ? "manual" : "automatic"}
    className={className}
  >
    <TabsList aria-label={label} className={CARD}>
      {items.map((item) =>
        item.to ? (
          <TabsTrigger key={item.value} value={item.value} asChild className={TAB}>
            <Link to={item.to} className="no-underline">
              {item.label}
            </Link>
          </TabsTrigger>
        ) : (
          <TabsTrigger key={item.value} value={item.value} className={TAB}>
            {item.label}
          </TabsTrigger>
        ),
      )}
    </TabsList>
    {children}
  </Tabs>
)
