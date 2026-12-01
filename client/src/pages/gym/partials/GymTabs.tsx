import { TabBar, type TabItem } from "@/components/TabBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useLocation } from "react-router-dom"

type GymTab = "overview" | "plans" | "splits"

const TABS: TabItem<GymTab>[] = [
  { value: "overview", label: "Overview", to: ROUTE_PATHS.GYM },
  { value: "plans", label: "Plans", to: ROUTE_PATHS.PLANS },
  // shortcut: the Splits page isn't built yet (ai-docs/todo.md); this tab shows "not found" until it is.
  { value: "splits", label: "Splits", to: ROUTE_PATHS.SPLITS },
]

// Gym's pages as tabs under the page title, phones only: the sidebar lists the same pages on desktop, and
// the bottom bar has no room for them.
export const GymTabs = () => {
  const { pathname } = useLocation()
  const value: GymTab = pathname.startsWith(ROUTE_PATHS.PLANS)
    ? "plans"
    : pathname.startsWith(ROUTE_PATHS.SPLITS)
      ? "splits"
      : "overview"
  return <TabBar label="Gym pages" items={TABS} value={value} className="lg:hidden" />
}
