export const ROUTE_PATHS = {
  ROOT: "/",
  HOME: "/home",
  GYM: "/gym",
  PLANS: "/gym/plans",
  /** Not built yet (ai-docs/todo.md): the sidebar links to it already. */
  SPLITS: "/gym/splits",
  PLAN_NEW: "/gym/plans/new",
  PLAN: "/gym/plans/:id",
  SPLIT_NEW: "/gym/splits/new",
  SPLIT_EDIT: "/gym/splits/:id/edit",
  EXERCISE_NEW: "/gym/exercises/new",
  /** A workout session (1g) for the workout planned on :date (YYYY-MM-DD); no date = today. */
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
  NOT_FOUND: "*",
} as const

export const planPath = (id: string) => ROUTE_PATHS.PLAN.replace(":id", encodeURIComponent(id))

export const foodEditPath = (id: string) => ROUTE_PATHS.FOOD_EDIT.replace(":id", encodeURIComponent(id))

export const splitEditPath = (id: string) => ROUTE_PATHS.SPLIT_EDIT.replace(":id", encodeURIComponent(id))

export const MAIN_ROUTE_ID = "main"

export const historyPath = (date: string) => ROUTE_PATHS.HISTORY.replace(":date?", encodeURIComponent(date))

export const sessionPath = (date: string) => ROUTE_PATHS.GYM_SESSION.replace(":date?", encodeURIComponent(date))
