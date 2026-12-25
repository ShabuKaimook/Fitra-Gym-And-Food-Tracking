import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSlidingPill } from "@/hooks/useSlidingPill"
import { cn } from "cn"
import { motion } from "motion/react"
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
  /** card (default): a white bar, the picked tab solid orange. underline: tabs across the whole width of the
   * card they're in, with a line under them and an orange one under the picked tab. segment: a small grey switch,
   * the picked side white, for inside a card. */
  variant?: "card" | "underline" | "segment"
  /** A heading at the left of the bar, which then only takes the room it needs. */
  title?: string
  /** For panel tabs; link tabs navigate on their own. */
  onValueChange?: (value: T) => void
  /** The panels (TabsContent from @/components/ui/tabs), shown under the bar. */
  children?: ReactNode
  className?: string
}

// The bar is one bordered white card holding the tabs; each tab drops its own border and background (the
// ui/tabs outline variant's). Restyled here, not in ui/tabs.
const CARD = "gap-1 rounded-2xl border border-line bg-surface p-1"
const TAB =
  "group-data-[variant=outline]/tabs-list:min-h-10 group-data-[variant=outline]/tabs-list:rounded-xl group-data-[variant=outline]/tabs-list:border-transparent group-data-[variant=outline]/tabs-list:bg-transparent data-active:border-transparent! data-active:bg-transparent!"

const UNDERLINE =
  "grid w-full auto-cols-fr grid-flow-col gap-0 border-y border-line p-0 group-data-horizontal/tabs:h-12.5"
const UNDERLINE_TAB =
  "h-full cursor-pointer gap-2 rounded-none text-base font-extrabold text-ink-2 after:hidden hover:text-ink data-active:text-primary-ink [&_svg:not([class*='size-'])]:size-4.5"

const SEGMENT = "inline-grid w-auto auto-cols-auto gap-0.5 rounded-2xl bg-canvas p-1"
const SEGMENT_TAB =
  "min-h-9! rounded-xl! border-transparent! bg-transparent! px-3.5 text-sm font-extrabold text-ink-2! data-active:text-primary-ink! data-active:shadow-none!"

// pill: what marks the picked tab and slides to the next one, under the labels.
const LOOK = {
  card: { bar: CARD, tab: TAB, pill: "-inset-y-px rounded-xl bg-primary" },
  underline: { bar: UNDERLINE, tab: UNDERLINE_TAB, pill: "-bottom-px mx-px h-0.75 bg-primary" },
  segment: { bar: SEGMENT, tab: SEGMENT_TAB, pill: "-inset-y-px rounded-xl bg-surface shadow-sm" },
}

// The app's tab bar, on shadcn's radix Tabs: bordered tabs side by side, the picked one solid orange, which slides
// over when you pick another. Two uses: switching panels in place (Days / Exercises, with TabsContent as children) and moving between
// sibling pages (Gym's Overview / Plans, with `to` on each item). Arrow keys move along the bar.
export const TabBar = <T extends string>({
  label,
  items,
  value,
  variant = "card",
  title,
  onValueChange,
  children,
  className,
}: Props<T>) => {
  const look = LOOK[variant]
  const slide = useSlidingPill(items.findIndex((i) => i.value === value))
  const content = (item: TabItem<T>) => (
    <>
      {item.value === value && <motion.span {...slide} className={cn("absolute -z-1", look.pill)} aria-hidden />}
      {item.label}
    </>
  )
  const bar = (
    <TabsList
      aria-label={label}
      variant={variant === "underline" ? "line" : "outline"}
      className={cn("isolate", look.bar, title && "w-auto flex-none")}
    >
      {items.map((item) =>
        item.to ? (
          <TabsTrigger key={item.value} value={item.value} asChild className={look.tab}>
            <Link to={item.to} className="no-underline">
              {content(item)}
            </Link>
          </TabsTrigger>
        ) : (
          <TabsTrigger key={item.value} value={item.value} className={look.tab}>
            {content(item)}
          </TabsTrigger>
        ),
      )}
    </TabsList>
  )
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onValueChange?.(v as T)}
      // Link tabs: arrows only move focus; Enter follows the link (automatic would select without navigating).
      activationMode={items.some((i) => i.to) ? "manual" : "automatic"}
      className={className}
    >
      {title ? (
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 type-card-title font-extrabold tracking-tight">{title}</h2>
          {bar}
        </div>
      ) : (
        bar
      )}
      {children}
    </Tabs>
  )
}
