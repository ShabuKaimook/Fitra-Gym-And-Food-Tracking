import { AppLayout } from "@/components/Layouts/AppLayout"
import { RouteError } from "@/components/RouteError"
import { MAIN_ROUTE_ID, ROUTE_PATHS } from "@/constants/routePaths"
import type { RouteObject } from "react-router-dom"
import { createBrowserRouter, Navigate } from "react-router-dom"
import { devRoutes } from "@/router/devRoutes"
import { page } from "./page"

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
          page(ROUTE_PATHS.PLAN, () => import("@/pages/gym/plan")),
        ],
      },
      page(ROUTE_PATHS.PLAN_NEW, () => import("@/pages/gym/plan/new"), { fullScreen: true }),
      page(ROUTE_PATHS.PLAN_EDIT, () => import("@/pages/gym/plan/edit"), { fullScreen: true }),
      // Splits are gone: a plan holds its own days. Old links go to the plans.
      redirect("/gym/splits/*", ROUTE_PATHS.PLANS),
      page(ROUTE_PATHS.EXERCISE_NEW, () => import("@/pages/exercise/new"), { fullScreen: true }),
      page(ROUTE_PATHS.GYM_SESSION, () => import("@/pages/gym/session"), { fullScreen: true }),
      page(ROUTE_PATHS.HISTORY, () => import("@/pages/gym/history")),
      page(ROUTE_PATHS.FOOD, () => import("@/pages/food")),
      page(ROUTE_PATHS.FOOD_LOG, () => import("@/pages/food/log")),
      page(ROUTE_PATHS.FOOD_CREATE, () => import("@/pages/food/form"), { fullScreen: true }),
      page(ROUTE_PATHS.FOOD_EDIT, () => import("@/pages/food/form"), { fullScreen: true }),
      // Dev only: empty in production builds (see devRoutes.ts).
      ...devRoutes,
      page(ROUTE_PATHS.NOT_FOUND, () => import("@/pages/not-found")),
    ],
  },
])
