import { createContext } from "react"

/** columns: side by side, "|" between them. rows: a line each, "–" between them. */
export type InfoLayout = "columns" | "rows"

/** The group's layout, for its InfoItems. */
export const InfoLayoutContext = createContext<InfoLayout>("columns")
