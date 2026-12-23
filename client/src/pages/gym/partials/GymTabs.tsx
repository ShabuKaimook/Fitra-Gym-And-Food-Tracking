import { TabBar, type TabItem } from "@/components/TabBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useLocation } from "react-router-dom"

type GymTab = "overview" | "plans"

const TABS: TabItem<GymTab>[] = [
  { value: "overview", label: "Overview", to: ROUTE_PATHS.GYM },
  { value: "plans", label: "Plans", to: ROUTE_PATHS.PLANS },
]

// Gym's pages as tabs under the page title, phones only: the sidebar lists the same pages on desktop, and
// the bottom bar has no room for them.
export const GymTabs = () => {
  const { pathname } = useLocation()
  const value: GymTab = pathname.startsWith(ROUTE_PATHS.PLANS) ? "plans" : "overview"
  return <TabBar label="Gym pages" items={TABS} value={value} className="md:hidden" />
}
