import { Button } from "@/components/Button"
import { IconButton } from "@/components/IconButton"
import { ProgressBar } from "@/components/ProgressBar"
import { Skeleton } from "@/components/Skeleton"
import { Plus, SquarePen, type LucideIcon } from "lucide-react"
import { useContext, type ReactNode } from "react"
import { InfoLayoutContext } from "../context"

/** Data colour family: --color-{tone}, -tint, -ink */
export type InfoTone = "activity" | "water" | "sleep"

type Props = {
  label: string
  /** In columns, an item with an icon has its label on top; one without has its value on top. */
  icon?: LucideIcon
  tone?: InfoTone
  /** null: nothing recorded, so the add button takes its place (never a 0). */
  value: string | null
  /** Small, after the value: "min", "/ 10,000", "of 12". */
  unit?: string
  /** Small line under the value, shown without a value too: "Quality 7/10". */
  detail?: string
  progress?: { value: number; max: number }
  /** Bar colour, over the tone's. */
  color?: string
  /** A dot of `color` before the label, to tell many items apart. */
  dot?: boolean
  /** After the label, e.g. an InfoTip. */
  info?: ReactNode
  /** Shows an edit button, or the add button when there's no value. */
  onEdit?: () => void
  /** The add button's text: "Add steps". */
  addLabel?: string
  loading?: boolean
  /** Not shown in the layout, e.g. the edit dialog while it's open. */
  children?: ReactNode
}

// Full class names so Tailwind can find them.
const ICON_TONE: Record<InfoTone, string> = {
  activity: "bg-activity-tint text-activity-ink",
  water: "bg-water-tint text-water-ink",
  sleep: "bg-sleep-tint text-sleep-ink",
}

// One fact in an InfoGroup, which decides whether it's a column or a row.
export const InfoItem = ({
  label,
  icon: Icon,
  tone,
  value,
  unit,
  detail,
  progress,
  color,
  dot,
  info,
  onEdit,
  addLabel = "Add",
  loading,
  children,
}: Props) => {
  const rows = useContext(InfoLayoutContext) === "rows"
  const empty = value === null

  const name = (
    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink-2">
      {Icon && (
        <span
          className={`grid size-7.5 flex-none place-items-center rounded-xl ${tone && !empty ? ICON_TONE[tone] : "bg-surface-2 text-ink-2"}`}
        >
          <Icon size={15} aria-hidden />
        </span>
      )}
      <span className="flex min-w-0 items-center">
        {dot && <span className="mr-1.5 size-2 flex-none rounded-full" style={{ background: color }} aria-hidden />}
        {label}
        {info}
      </span>
    </span>
  )
  const number = loading ? (
    <Skeleton className="my-1 h-6 w-20 rounded-lg" />
  ) : empty ? (
    onEdit && (
      <Button variant="ghost" size="sm" onClick={onEdit} className="-ml-1 self-start px-1 hover:bg-transparent">
        <Plus size={14} aria-hidden />
        {addLabel}
      </Button>
    )
  ) : (
    <span className="whitespace-nowrap">
      <span className={`font-extrabold tracking-tight ${Icon ? "text-xl" : "text-2xl"}`}>{value}</span>
      {unit && <span className={`ml-1 font-bold text-ink-2 ${Icon ? "text-xs" : "text-sm"}`}>{unit}</span>}
    </span>
  )
  const more = !loading && detail && <span className="text-xs leading-4.5 text-ink-2">{detail}</span>
  const bar = !loading && !empty && progress && (
    <ProgressBar
      {...progress}
      color={color ?? `var(--color-${tone ?? "primary"})`}
      // A dotted item's track is a faint shade of its own colour (hex + alpha).
      trackColor={dot && color ? `${color}26` : undefined}
      className="h-2"
    />
  )
  const edit = !loading && !empty && onEdit && (
    <IconButton label={`Edit ${label.toLowerCase()}`} size="sm" tone="muted" onClick={onEdit} className="-mr-1.5">
      <SquarePen size={15} aria-hidden />
    </IconButton>
  )

  if (rows)
    return (
      <li className="flex min-h-13 flex-wrap items-center gap-x-3 gap-y-1.5 py-2 sm:flex-nowrap">
        <span className="flex-1 sm:w-28 sm:flex-none">{name}</span>
        {/* Phones have no room for it between the name and the value, so it goes under them. */}
        <span className={`min-w-0 max-sm:order-last max-sm:basis-full sm:flex-1 ${bar ? "" : "max-sm:hidden"}`}>
          {bar}
        </span>
        <span className="flex flex-col items-end">
          {number}
          {more}
        </span>
        {edit}
        {children}
      </li>
    )

  if (!Icon)
    return (
      <li className="flex min-w-0 flex-col">
        {number}
        {name}
        {more}
        {/* At the bottom, so bars line up beside an item with a detail line. */}
        {bar && <span className="mt-auto flex flex-col pt-0.5">{bar}</span>}
        {children}
      </li>
    )

  return (
    <li className="flex min-w-0 flex-col gap-1.5">
      <span className="flex min-h-8 items-center justify-between">
        {name}
        {edit}
      </span>
      {number}
      {more}
      {/* At the bottom, so bars line up beside an item with a detail line. */}
      {bar && <span className="mt-auto block">{bar}</span>}
      {children}
    </li>
  )
}
