export const ROUTE_PATHS = {
  ROOT: "/",
  HOME: "/home",
  GYM: "/gym",
  PLANS: "/gym/plans",
  PLAN_NEW: "/gym/plans/new",
  SPLIT_NEW: "/gym/splits/new",
  SPLIT_EDIT: "/gym/splits/:id/edit",
  EXERCISE_NEW: "/gym/exercises/new",
  FOOD: "/food",
  FOOD_LOG: "/food/log",
  FOOD_NEW: "/food/new",
  FOOD_EDIT: "/food/edit",
  ACTIVITY: "/activity",
  RECOVERY: "/recovery",
  BODY: "/body",
  ANALYSIS: "/analysis",
  PROFILE: "/profile",
  /** Dev builds only: tokens and shared components. */
  DEV_DESIGN_SYSTEM: "/dev/design-system",
  NOT_FOUND: "*",
} as const

export const splitEditPath = (id: string) => ROUTE_PATHS.SPLIT_EDIT.replace(":id", encodeURIComponent(id))

export const MAIN_ROUTE_ID = "main"
