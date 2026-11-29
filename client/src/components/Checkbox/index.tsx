import { cn } from "cn"
import type { ComponentProps, ReactNode } from "react"

type Props = Omit<ComponentProps<"input">, "type" | "children"> & {
  /** The text beside it. With it, the box and text are wrapped in a <label>; without it, put the box in
   * your own <label> (a list row) or give it an aria-label. */
  children?: ReactNode
}

// Checkbox: a rounded orange box with a white tick when checked, a grey outline when not. A real
// <input type="checkbox"> underneath (drawn over by appearance-none), so forms, keyboard and screen readers
// work as usual. `className` goes on the label when there is one, else on the box.
export const Checkbox = ({ children, className, ...props }: Props) => {
  const box = (
    <span className={cn("relative size-5 flex-none", !children && className)}>
      {/* size-full, not just inset-0: Safari won't stretch a form control by its insets, so the box came out
          smaller than the tick. */}
      <input
        type="checkbox"
        className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-md border-2 border-ink-3 bg-surface transition-colors duration-150 checked:border-primary checked:bg-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50"
        {...props}
      />
      {/* Own tick, drawn centred in the 20px box (lucide's Check sits off-centre in its frame). */}
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full text-on-primary opacity-0 transition-opacity duration-150 peer-checked:opacity-100"
      >
        <path
          d="M5.5 10.5l3 3 6-6.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
  if (!children) return box
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 type-body", className)}>
      {box}
      {children}
    </label>
  )
}
