import { cn } from "cn"
import { createContext, useContext, type CSSProperties, type ReactNode } from "react"
import { useFormErrors } from "./FormContext"

const STACK = {
  sm: { list: "sm:grid-cols-(--list-cols)", item: "sm:col-span-2 sm:grid-cols-subgrid" },
  md: { list: "md:grid-cols-(--list-cols)", item: "md:col-span-2 md:grid-cols-subgrid" },
} as const

type ListContextValue = { itemClass: string; rules: boolean; end: boolean }
// Lets a FormItem read its list's settings; a FormItem outside a list still works.
const ListContext = createContext<ListContextValue | null>(null)

type ListProps = {
  /** Pairs per line. */
  columns?: 1 | 2
  /** A rule between lines. "vertical" also draws one between the two pairs (columns 2). */
  divider?: boolean | "vertical"
  /** Width of the label column, shared by every item so values line up. "auto" sizes to the longest label. */
  labelWidth?: "auto" | string
  /** "end" pushes controls to the right edge like a settings screen; "start" keeps them in one left column. */
  valueAlign?: "start" | "end"
  /** Below this the label sits above its value. */
  stack?: keyof typeof STACK
  className?: string
  children: ReactNode
}

// Settings-style lines: label on the left, control on the right. Items share one grid (subgrid), so
// the label column is the same width on every line.
export const FormList = ({
  columns = 1,
  divider = true,
  labelWidth = "auto",
  valueAlign = "end",
  stack = "sm",
  className,
  children,
}: ListProps) => {
  const pair = `${labelWidth} minmax(0, 1fr)`
  const template = Array.from({ length: columns }, () => pair).join(" ")
  const vertical = divider === "vertical" && columns === 2
  return (
    // overflow-hidden + -mt-px: every item draws a rule above itself, and the first line's is clipped.
    <div className={cn("overflow-hidden", className)}>
      <div
        className={cn(
          "-mt-px grid grid-cols-1 gap-x-3",
          STACK[stack].list,
          vertical &&
            "sm:[&>:nth-child(odd)]:border-r sm:[&>:nth-child(odd)]:border-line-soft sm:[&>:nth-child(odd)]:pr-3",
        )}
        style={{ "--list-cols": template } as CSSProperties}
      >
        <ListContext.Provider
          value={{ itemClass: STACK[stack].item, rules: divider !== false, end: valueAlign === "end" }}
        >
          {children}
        </ListContext.Provider>
      </div>
    </div>
  )
}

type ItemProps = {
  label: ReactNode
  /** Smaller line under the label. */
  hint?: ReactNode
  /** Field path: shows that field's error under the value, and turns the label red. */
  name?: string
  /** Shows the children as plain text. */
  readOnly?: boolean
  /** Overrides the list's setting for this item. */
  divider?: boolean
  children: ReactNode
}

export const FormItem = ({ label, hint, name, readOnly, divider, children }: ItemProps) => {
  const list = useContext(ListContext)
  const error = useFormErrors()[name ?? ""]
  const rules = divider ?? list?.rules ?? false
  const end = list?.end ?? true
  return (
    <div
      className={cn(
        "grid grid-cols-1 items-center gap-x-3 gap-y-1.5 py-3",
        list?.itemClass,
        rules && "border-t border-line-soft",
      )}
    >
      <div className="min-w-0">
        <div className={cn("text-sm font-bold", error && "text-danger")}>{label}</div>
        {hint && <div className="text-xs text-ink-2">{hint}</div>}
      </div>
      <div className={cn("flex min-w-0 flex-col gap-1", end ? "sm:items-end" : "sm:items-start")}>
        {readOnly ? <span className="text-sm font-semibold text-ink-2">{children}</span> : children}
        {error && (
          <span role="alert" className="text-xs font-semibold text-danger">
            {error}
          </span>
        )}
      </div>
    </div>
  )
}
