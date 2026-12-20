import { AppLayout } from "@/components/Layouts/AppLayout"
import { RouteError } from "@/components/RouteError"
import { MAIN_ROUTE_ID, ROUTE_PATHS } from "@/constants/routePaths"
import type { RouteHandle } from "@/hooks/useFullScreen"
import type { ComponentType } from "react"
import type { NonIndexRouteObject, RouteObject } from "react-router-dom"
import { createBrowserRouter, Navigate } from "react-router-dom"

type PageLoader = () => Promise<{ default: ComponentType }>

// Each page is its own chunk; the route id is its path so the nav can highlight it.
const page = (path: string, load: PageLoader, handle?: RouteHandle): NonIndexRouteObject => ({
  id: path,
  path,
  handle,
  lazy: async () => ({ Component: (await load()).default }),
})

const redirect = (from: string, to: string): RouteObject => ({
  path: from,
  element: <Navigate to={to} replace />,
})

export const router = createBrowserRouter([
  {
    id: MAIN_ROUTE_ID,
    element: <AppLayout />,
    errorElement: <RouteError />,
    HydrateFallback: () => null,
    children: [
      redirect(ROUTE_PATHS.ROOT, ROUTE_PATHS.HOME),
      page(ROUTE_PATHS.HOME, () => import("@/pages/home")),
      // Overview and Plans share one frame: page header and tabs.
      {
        lazy: async () => ({ Component: (await import("@/pages/gym/layout")).default }),
        children: [
          page(ROUTE_PATHS.GYM, () => import("@/pages/gym")),
          page(ROUTE_PATHS.PLANS, () => import("@/pages/gym/plan")),
        ],
      },
      page(ROUTE_PATHS.PLAN, () => import("@/pages/gym/plan/one")),
      page(ROUTE_PATHS.PLAN_NEW, () => import("@/pages/gym/plan/new"), { fullScreen: true }),
      page(ROUTE_PATHS.SPLIT_NEW, () => import("@/pages/gym/split/new"), { fullScreen: true }),
      page(ROUTE_PATHS.SPLIT_EDIT, () => import("@/pages/gym/split/edit"), { fullScreen: true }),
      page(ROUTE_PATHS.EXERCISE_NEW, () => import("@/pages/exercise/new"), { fullScreen: true }),
      page(ROUTE_PATHS.FOOD_LOG, () => import("@/pages/food/log")),
      page(ROUTE_PATHS.FOOD_CREATE, () => import("@/pages/food/form"), { fullScreen: true }),
      page(ROUTE_PATHS.FOOD_EDIT, () => import("@/pages/food/form"), { fullScreen: true }),
      // Dev only: import.meta.env.DEV is false in production builds, so this page isn't even bundled there.
      // Read inline, not via IS_DEV from constants/env: Vite only drops these chunks when the check is a
      // literal in this file. Through an import they're still built and precached, just never loaded.
      ...(import.meta.env.DEV
        ? [
            page(ROUTE_PATHS.DEV_DESIGN_SYSTEM, () => import("@/pages/dev/design-system")),
            page(ROUTE_PATHS.DEV_FORM, () => import("@/pages/dev/form"), { fullScreen: true }),
          ]
        : []),
      page(ROUTE_PATHS.NOT_FOUND, () => import("@/pages/not-found")),
    ],
  },
])
