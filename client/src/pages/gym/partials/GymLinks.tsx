import { ListItem } from "@/components/ListItem"
import { ROUTE_PATHS } from "@/constants/routePaths"
import type { WorkoutSession } from "@/services/WorkoutService/types/Workout"
import { startOfToday, toDateKey } from "@/utils/date"
import { ChevronRight, History, LayoutList, Library, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

type Props = {
  templates: number | undefined
  /** The last workout, that day's own included. */
  lastSession: Pick<WorkoutSession, "name" | "date"> | null | undefined
}

const shortDate = (date: string) =>
  date === toDateKey(startOfToday())
    ? "today"
    : new Date(`${date}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })

// Templates, the exercise library and workout history,
// as tappable rows. Counts show once loaded.
export const GymLinks = ({ templates, lastSession }: Props) => (
  <div className="grid gap-2 lg:grid-cols-3 lg:gap-3">
    <LinkRow
      icon={LayoutList}
      title="Templates"
      detail={templates === undefined ? "" : `${templates} saved workout${templates === 1 ? "" : "s"}`}
    />
    <LinkRow icon={Library} title="Exercise library" detail="Browse or create exercises" />
    <LinkRow
      icon={History}
      title="Workout history"
      to={ROUTE_PATHS.HISTORY_LATEST}
      detail={
        lastSession
          ? `Last: ${lastSession.name}, ${shortDate(lastSession.date)}`
          : lastSession === null
            ? "No workouts yet"
            : ""
      }
    />
  </div>
)

type RowProps = { icon: LucideIcon; title: string; detail: string; to?: string; className?: string }

// shortcut: a row with no `to` does nothing yet; its screen isn't built.
const LinkRow = ({ icon: Icon, title, detail, to, className = "" }: RowProps) => {
  const row = {
    variant: "card",
    className: `hover:bg-surface-2 ${className}`,
    start: (
      <span className="grid size-9 flex-none place-items-center rounded-xl bg-primary-50 text-primary-ink">
        <Icon size={17} aria-hidden />
      </span>
    ),
    title,
    subtitle: detail,
    end: <ChevronRight size={18} className="flex-none text-ink-3" aria-hidden />,
  } as const
  return to ? <ListItem as={Link} to={to} {...row} /> : <ListItem as="button" type="button" {...row} />
}
