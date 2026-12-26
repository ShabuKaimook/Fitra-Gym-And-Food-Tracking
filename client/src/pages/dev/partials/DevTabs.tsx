import { TabBar, type TabItem } from "@/components/TabBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useLocation } from "react-router-dom"

const TABS: TabItem<string>[] = [
  { value: ROUTE_PATHS.DEV_DESIGN_SYSTEM, label: "Design system", to: ROUTE_PATHS.DEV_DESIGN_SYSTEM },
  { value: ROUTE_PATHS.DEV_FOOD, label: "Food", to: ROUTE_PATHS.DEV_FOOD },
]

// Switches between the dev pages: they aren't in the nav.
export const DevTabs = () => <TabBar label="Dev pages" items={TABS} value={useLocation().pathname} />
