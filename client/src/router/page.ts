import type { RouteHandle } from "@/hooks/useFullScreen"
import type { ComponentType } from "react"
import type { NonIndexRouteObject } from "react-router-dom"

type PageLoader = () => Promise<{ default: ComponentType }>

// Each page is its own chunk; the route id is its path so the nav can highlight it.
export const page = (path: string, load: PageLoader, handle?: RouteHandle): NonIndexRouteObject => ({
  id: path,
  path,
  handle,
  lazy: async () => ({ Component: (await load()).default }),
})
