import { ROUTE_PATHS } from "@/constants/routePaths"
import { page } from "./page"

// Dev-only pages. Production builds swap this file for devRoutes.prod.ts (see the alias in vite.config.ts),
// so these pages aren't built or precached there at all.
export const devRoutes = [
  page(ROUTE_PATHS.DEV_DESIGN_SYSTEM, () => import("@/pages/dev/design-system")),
  page(ROUTE_PATHS.DEV_FORM, () => import("@/pages/dev/form"), { fullScreen: true }),
  page(ROUTE_PATHS.DEV_FOOD, () => import("@/pages/dev/food")),
]
