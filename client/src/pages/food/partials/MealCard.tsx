import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { SwipeRow } from "@/components/SwipeRow"
import { MACROS } from "@/constants/nutrients"
import { fmt } from "@/pages/food/log/food"
import type { FoodEntry } from "@/services/FoodService/types/Food"
import { Plus, Trash2, Utensils } from "lucide-react"

type Props = {
  label: string
  entries: FoodEntry[]
  /** The food log for this meal and day. */
  addUrl: string
  onDelete: (entry: FoodEntry) => void
  onOpen: (entry: FoodEntry) => void
}

export const MealCard = ({ label, entries, addUrl, onDelete, onOpen }: Props) => {
  const empty = entries.length === 0
  return (
    <Card
      as="section"
      aria-label={label}
      className={`flex flex-col gap-2 ${empty ? "border-line/80 bg-surface-2" : ""}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="m-0 text-base font-extrabold">{label}</h2>
        {empty ? null : (
          <span className="whitespace-nowrap tabular-nums">
            <span className="text-xl font-extrabold tracking-tight">
              {Math.round(entries.reduce((s, e) => s + e.calories, 0)).toLocaleString()}
            </span>
            <span className="ml-1 text-xs font-bold text-ink-2">kcal</span>
          </span>
        )}
      </div>

      {empty ? (
        <p className="m-0 text-xs font-bold text-ink-2">Nothing logged yet</p>
      ) : (
        <ul className="-mx-3.5 my-0 list-none p-0">
          {entries.map((e) => (
            <li
              key={e.id}
              className="relative not-first:before:absolute not-first:before:inset-x-3.5 not-first:before:top-0 not-first:before:h-px not-first:before:bg-line"
            >
              <SwipeRow
                className="gap-3 px-3.5 py-2"
                slideLeft={{
                  label: "Delete",
                  ariaLabel: `Delete ${e.name}`,
                  icon: Trash2,
                  tone: "danger",
                  onClick: () => onDelete(e),
                }}
              >
                <Button
                  variant="plain"
                  size="none"
                  onClick={() => onOpen(e)}
                  className="flex min-w-0 flex-1 cursor-pointer items-stretch gap-3 text-left"
                >
                  <span className="grid size-10 flex-none place-items-center self-center rounded-xl bg-surface-2 text-ink-3">
                    <Utensils size={16} aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-extrabold">{e.name}</span>
                    <span className="text-xs font-bold text-ink-2">
                      {fmt(e.amount)} {e.unit}
                    </span>
                    <span className="flex flex-wrap gap-x-3 text-xs font-bold text-ink-2 tabular-nums">
                      {MACROS.map(({ key, label: name, icon: Icon, text }) => {
                        const grams = e[key]
                        return (
                          <span key={key} className="inline-flex items-center gap-1">
                            <Icon size={13} className={text} aria-hidden />
                            <span className="sr-only">{name}</span>
                            {grams === null ? "–" : `${fmt(grams)} g`}
                          </span>
                        )
                      })}
                    </span>
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    <span className="text-base font-extrabold">{Math.round(e.calories).toLocaleString()}</span>
                    <span className="ml-1 text-xs font-bold text-ink-2">kcal</span>
                  </span>
                </Button>
              </SwipeRow>
            </li>
          ))}
        </ul>
      )}

      <Button variant="ghost" size="sm" to={addUrl} className="self-center hover:bg-transparent">
        <Plus size={14} aria-hidden />
        Add food
      </Button>
    </Card>
  )
}
