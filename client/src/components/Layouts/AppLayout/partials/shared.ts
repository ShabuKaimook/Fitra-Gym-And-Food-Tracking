import type { LucideIcon } from "lucide-react"

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** Sidebar only: pages under this one, listed beneath it while you're in that section or its V is open. */
  sub?: { to: string; label: string; end?: boolean }[]
}

// shortcut: hard-coded user until auth/profile exists, then read it from a query hook.
export const USER = { name: "Alex", initial: "A", plan: "Personal" }

export const avatar =
  "grid size-8 flex-none place-items-center rounded-full bg-avatar text-sm font-extrabold text-avatar-ink"
