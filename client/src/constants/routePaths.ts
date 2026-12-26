export const ROUTE_PATHS = {
  ROOT: "/",
  HOME: "/home",
  GYM: "/gym",
  PLANS: "/gym/plans",
  PLAN_NEW: "/gym/plans/new",
  /** All plans with this one open. */
  PLAN: "/gym/plans/:id",
  PLAN_EDIT: "/gym/plans/:id/edit",
  EXERCISE_NEW: "/gym/exercises/new",
  /** A workout session (1g) on :date (YYYY-MM-DD); no date = today. ?day=3 = that day of the plan, not the next one. */
  GYM_SESSION: "/gym/session/:date?",
  /** Today's workout session: the Log menu and Gym's Start workout. */
  GYM_SESSION_TODAY: "/gym/session",
  /** The workout done on :date (YYYY-MM-DD); no date = the last one done. */
  HISTORY: "/gym/history/:date?",
  HISTORY_LATEST: "/gym/history",
  FOOD: "/food",
  FOOD_LOG: "/food/log",
  FOOD_CREATE: "/food/create",
  FOOD_EDIT: "/food/edit/:id",
  ACTIVITY: "/activity",
  RECOVERY: "/recovery",
  BODY: "/body",
  ANALYSIS: "/analysis",
  PROFILE: "/profile",
  /** Dev builds only: tokens and shared components. */
  DEV_DESIGN_SYSTEM: "/dev/design-system",
  DEV_FORM: "/dev/form",
  DEV_FOOD: "/dev/food",
  NOT_FOUND: "*",
} as const

export const planPath = (id: string) => ROUTE_PATHS.PLAN.replace(":id", encodeURIComponent(id))

export const foodEditPath = (id: string) => ROUTE_PATHS.FOOD_EDIT.replace(":id", encodeURIComponent(id))

export const planEditPath = (id: string) => ROUTE_PATHS.PLAN_EDIT.replace(":id", encodeURIComponent(id))

/** New plan, starting from a copy of this one. */
export const planCopyPath = (id: string) => `${ROUTE_PATHS.PLAN_NEW}?from=${encodeURIComponent(id)}`

export const MAIN_ROUTE_ID = "main"

export const historyPath = (date: string) => ROUTE_PATHS.HISTORY.replace(":date?", encodeURIComponent(date))

export const sessionPath = (date: string) => ROUTE_PATHS.GYM_SESSION.replace(":date?", encodeURIComponent(date))
