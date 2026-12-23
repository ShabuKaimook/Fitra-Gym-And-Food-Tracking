import { Collapse, CollapseChevron } from "@/components/Collapse"
import { IconButton } from "@/components/IconButton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { cn } from "cn"
import { Activity, Dumbbell, House, Images, Moon, Settings, TrendingUp, Utensils } from "lucide-react"
import { useId, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { savedFold, saveFold } from "./savedFold"
import { avatar, USER, type NavItem } from "./shared"

const SECTIONS: { section: string; items: NavItem[] }[] = [
  {
    section: "Menu",
    items: [
      { to: ROUTE_PATHS.HOME, label: "Home", icon: House },
      {
        to: ROUTE_PATHS.GYM,
        label: "Gym",
        icon: Dumbbell,
        sub: [
          { to: ROUTE_PATHS.GYM, label: "Overview", end: true },
          { to: ROUTE_PATHS.PLANS, label: "All plans" },
          { to: ROUTE_PATHS.GYM_SESSION_TODAY, label: "Workout" },
          { to: ROUTE_PATHS.HISTORY_LATEST, label: "History" },
        ],
      },
      { to: ROUTE_PATHS.FOOD, label: "Food", icon: Utensils },
    ],
  },
  {
    section: "Progress",
    items: [
      { to: ROUTE_PATHS.ACTIVITY, label: "Activity", icon: Activity },
      { to: ROUTE_PATHS.RECOVERY, label: "Recovery", icon: Moon },
      { to: ROUTE_PATHS.BODY, label: "Body & photos", icon: Images },
      { to: ROUTE_PATHS.ANALYSIS, label: "Analysis", icon: TrendingUp },
    ],
  },
]

// One page in the nav. One with pages under it (Gym) lists them beneath while you're anywhere in it; its V folds or
// shows them without leaving the page, and that sticks on every page and after a reload.
const Item = ({ to, label, icon: Icon, sub }: NavItem) => {
  const { pathname } = useLocation()
  const id = useId()
  const inside = pathname.startsWith(to)
  const [choice, setChoice] = useState(() => savedFold(to))
  const open = choice ?? inside
  const choose = (next: boolean | undefined) => {
    setChoice(next)
    saveFold(to, next)
  }
  return (
    <div>
      <div className="group relative">
        <NavLink
          to={to}
          // Going to a folded section opens it again.
          onClick={() => choice === false && choose(undefined)}
          className={({ isActive }) =>
            `flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-bold ${isActive ? "bg-primary-50 text-primary-ink [&_svg]:text-primary" : "text-ink-2 group-hover:bg-surface-2"}`
          }
        >
          <Icon size={17} aria-hidden />
          {label}
        </NavLink>
        {sub && (
          <IconButton
            label={`${open ? "Hide" : "Show"} ${label} pages`}
            size="lg"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => choose(!open)}
            className={cn("absolute top-0 right-0 hover:bg-transparent", inside && "text-primary-ink")}
          >
            <CollapseChevron open={open} size={16} />
          </IconButton>
        )}
      </div>
      {sub && (
        // -mx/px: room for the links' focus outline, which the fold would clip.
        <Collapse id={id} open={open} className="-mx-1" innerClassName="px-1">
          <ul className="m-0 flex list-none flex-col gap-1 p-0 pt-1">
            {sub.map((s) => (
              <li key={s.label}>
                <NavLink
                  to={s.to}
                  end={s.end}
                  className={({ isActive }) =>
                    `flex min-h-9 items-center rounded-xl py-1.5 pr-2.5 pl-9.5 text-sm ${isActive ? "font-extrabold text-primary-ink" : "font-semibold text-ink-2 hover:bg-surface-2"}`
                  }
                >
                  {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </Collapse>
      )}
    </div>
  )
}

// Desktop only (from md): logo, nav sections, and the user with a Settings link. The bottom bar on phones has no
// sub-pages.
export const Sidebar = () => (
  <aside className="sticky top-0 hidden h-dvh flex-col gap-0.5 border-r border-line bg-surface px-3 pt-5 pb-4 md:flex">
    <Link to={ROUTE_PATHS.HOME} className="mx-1.5 mb-5 flex items-center gap-2 text-xl font-extrabold tracking-tight">
      {/* 192px source keeps the 28px mark sharp on high-density screens */}
      <img src="/fitra-favicon/favicon-192x192.png" alt="" className="size-7 flex-none" />
      <span>
        <span className="text-primary">Fit</span>ra
      </span>
    </Link>

    {/* Scrolls on a short window, so the user row stays in view. -mx/px: room for the focus outline. */}
    <nav aria-label="Main" className="-mx-1 min-h-0 overflow-y-auto px-1">
      {SECTIONS.map(({ section, items }) => (
        <div key={section} className="flex flex-col gap-1">
          <div className="px-2.5 pt-2.5 pb-0.5 text-xs font-bold text-ink-2">{section}</div>
          {items.map((item) => (
            <Item key={item.to} {...item} />
          ))}
        </div>
      ))}
    </nav>

    <div className="mt-auto flex items-center gap-2 border-t border-line px-1 pt-3">
      <div className={avatar}>{USER.initial}</div>
      <div>
        <div className="text-sm leading-tight font-bold">{USER.name}</div>
        <div className="text-xs leading-snug text-ink-2">{USER.plan}</div>
      </div>
      <IconButton label="Settings" size="xl" to={ROUTE_PATHS.PROFILE} className="ml-auto">
        <Settings size={16} aria-hidden />
      </IconButton>
    </div>
  </aside>
)
