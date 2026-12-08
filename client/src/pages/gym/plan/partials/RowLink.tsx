import { ChevronRight } from "lucide-react"
import type { ComponentProps } from "react"
import { Link } from "react-router-dom"

// A list row that opens the plan: the <li> holds the divider, the link fills it.
export const RowLink = ({ className, children, ...props }: ComponentProps<typeof Link>) => (
  <li className="border-b border-line-soft last:border-b-0">
    <Link
      {...props}
      className={`${className ?? ""} -mx-2 rounded-xl px-2 text-inherit no-underline hover:bg-surface-2`}
    >
      {children}
      <ChevronRight size={18} aria-hidden className="flex-none text-ink-3" />
    </Link>
  </li>
)
