import { cn } from "cn"
import { createContext, useContext, type CSSProperties, type ReactNode } from "react"

type Divider = false | "top" | "bottom" | "both"
type Stack = "sm" | "md" | "never"

const GAP = { sm: "gap-2", md: "gap-3", lg: "gap-4" } as const
const ALIGN = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" } as const
// Below the breakpoint a row is one column; "never" keeps it as a row on phones too.
const FLEX = { sm: "flex-col sm:flex-row", md: "flex-col md:flex-row", never: "flex-row" } as const
// Per-breakpoint columns, e.g. cols={{ sm: 2, lg: 3 }}: one column below the first key.
const RESP = {
  sm: "sm:grid-cols-(--cols-sm)",
  md: "md:grid-cols-(--cols-md)",
  lg: "lg:grid-cols-(--cols-lg)",
} as const
const tpl = (c: number | string) => (typeof c === "number" ? `repeat(${c}, minmax(0, 1fr))` : c)
const GRID = { sm: "sm:grid-cols-(--cols)", md: "md:grid-cols-(--cols)", never: "grid-cols-(--cols)" } as const

// A cell's grow / basis / span only apply once the row is a row, so they follow the row's stack setting.
const CELL = {
  sm: {
    grow: "sm:flex-1",
    basis: "sm:basis-(--basis)",
    span: { 1: "", 2: "sm:col-span-2", 3: "sm:col-span-3", 4: "sm:col-span-4" },
  },
  md: {
    grow: "md:flex-1",
    basis: "md:basis-(--basis)",
    span: { 1: "", 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4" },
  },
  never: {
    grow: "flex-1",
    basis: "basis-(--basis)",
    span: { 1: "", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4" },
  },
} as const
const StackContext = createContext<Stack>("sm")

/** A rule above and/or below. The first row of a group has no rule above it, and the last none below. */
const dividerClass = (divider: Divider | undefined) =>
  cn(
    (divider === "top" || divider === "both") && "border-t border-line-soft pt-3 first:border-t-0 first:pt-0",
    (divider === "bottom" || divider === "both") && "border-b border-line-soft pb-3 last:border-b-0 last:pb-0",
  )

type RowProps = {
  /** "flex": children keep their own widths (a growing field plus a fixed unit). "grid": equal columns that line up across rows. */
  layout?: "flex" | "grid"
  /** Grid only: a number of equal columns, or a template like "1fr auto". */
  cols?: number | string | { sm?: number | string; md?: number | string; lg?: number | string }
  gap?: keyof typeof GAP
  /** "end" lines inputs up when the labels above them wrap differently. */
  align?: keyof typeof ALIGN
  /** Breakpoint below which the row becomes one column. */
  stack?: Stack
  divider?: Divider
  className?: string
  children: ReactNode
}

// Fields on one line. Put FormCell around a child to size it.
export const FormRow = ({
  layout = "flex",
  cols = 2,
  gap = "md",
  align = "stretch",
  stack: stackProp,
  divider = false,
  className,
  children,
}: RowProps) => {
  const resp = typeof cols === "object" ? cols : undefined
  const keys = resp ? (["sm", "md", "lg"] as const).filter((k) => resp[k] !== undefined) : []
  // Cell spans only apply from the first breakpoint that has columns.
  const stack = stackProp ?? (keys[0] === "md" || keys[0] === "lg" ? "md" : "sm")
  return (
    <StackContext.Provider value={stack}>
      <div
        className={cn(
          layout === "grid"
            ? cn("grid grid-cols-1", resp ? keys.map((k) => RESP[k]) : GRID[stack])
            : cn("flex", FLEX[stack]),
          GAP[gap],
          ALIGN[align],
          dividerClass(divider),
          className,
        )}
        style={
          layout === "grid"
            ? ({
                "--cols": resp ? undefined : tpl(cols as number | string),
                ...Object.fromEntries(keys.map((k) => [`--cols-${k}`, tpl(resp![k]!)])),
              } as CSSProperties)
            : undefined
        }
      >
        {children}
      </div>
    </StackContext.Provider>
  )
}

type CellProps = {
  /** Flex row: take the free space. */
  grow?: boolean
  /** Flex row: a fixed starting width, e.g. "6rem". */
  basis?: string
  /** Grid row: how many columns to cover. */
  span?: 1 | 2 | 3 | 4
  className?: string
  children: ReactNode
}

// Sizes one child of a FormRow. Ignored below the row's stack breakpoint.
export const FormCell = ({ grow, basis, span = 1, className, children }: CellProps) => {
  const cell = CELL[useContext(StackContext)]
  return (
    <div
      className={cn("min-w-0", grow && cell.grow, basis && cell.basis, cell.span[span], className)}
      style={basis ? ({ "--basis": basis } as CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}

type GroupProps = {
  title?: string
  divider?: Divider
  className?: string
  children: ReactNode
}

// A titled block of rows, e.g. "Micronutrients".
export const FormGroup = ({ title, divider = false, className, children }: GroupProps) => (
  <section className={cn("flex flex-col gap-3", dividerClass(divider), className)}>
    {title && <h2 className="m-0 text-sm font-extrabold text-ink-2">{title}</h2>}
    {children}
  </section>
)

type DividerProps = {
  /** Text between two lines, e.g. "Optional". */
  label?: string
  /** Narrower than the card, to line up with the fields. */
  inset?: boolean
}

// A standalone rule for places the divider prop doesn't reach.
export const FormDivider = ({ label, inset }: DividerProps) =>
  label ? (
    <div role="separator" className={cn("flex items-center gap-2 text-xs font-bold text-ink-3", inset && "mx-3")}>
      <span className="h-px flex-1 bg-line-soft" aria-hidden />
      {label}
      <span className="h-px flex-1 bg-line-soft" aria-hidden />
    </div>
  ) : (
    <hr className={cn("m-0 h-px border-0 bg-line-soft", inset && "mx-3")} />
  )
