import { Button } from "@/components/Button"
import { DrawerDialog } from "@/components/DrawerDialog"
import { IconButton } from "@/components/IconButton"
import { Stepper } from "@/components/Stepper"
import { ILLUSTRATIONS } from "@/constants/illustrations"
import { MACROS, MICROS } from "@/constants/nutrients"
import { useFood, useUpdateFood } from "@/hooks/queries/useFoods"
import { useUnits } from "@/hooks/queries/useUnits"
import { amountUnits, basisText, fmt, nutrientsFor, toBase, type AmountUnit } from "@/pages/food/log/food"
import type { EntryChanges, Food, FoodEntry } from "@/services/FoodService/types/Food"
import { Ellipsis, ImagePlus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"
import { PhotoSheet } from "./PhotoSheet"

type Props = {
  entry: FoodEntry
  /** "Breakfast". */
  mealLabel: string
  saving: boolean
  /** Resolves once saved; the sheet then closes. */
  onSave: (changes: EntryChanges) => Promise<unknown>
  onRemove: () => void
  onClose: () => void
}

const menuItem = "flex min-h-11 w-full items-center justify-start gap-2.5 rounded-xl px-2.5 text-sm font-bold"

// A logged food: change how much was eaten (weight or unit) and watch its nutrients follow.
export const EntrySheet = ({ entry, mealLabel, saving, onSave, onRemove, onClose }: Props) => {
  const food = useFood(entry.foodId).data
  const units = useUnits().data
  const updateFood = useUpdateFood()
  const [{ amount, unit }, setAmount] = useState<{ amount: number; unit: AmountUnit }>(entry)
  const [menu, setMenu] = useState(false)
  const [photo, setPhoto] = useState(false)

  // Until the food loads (or if it's gone) only the logged unit is known.
  const self: Food = food ?? {
    id: entry.foodId,
    name: entry.name,
    brand: null,
    unit: entry.unit,
    per: entry.amount,
    serving: null,
    nutrients: entry,
  }
  const base = toBase(self, amount, unit, units)
  // Scaled from what was logged, not from the food: an entry keeps its own nutrients.
  const nutrients = nutrientsFor({ ...self, per: entry.amount, nutrients: entry }, base)
  const { own, other } = amountUnits(self, units)
  const options = own.length + other.length > 1 ? [...own, ...other] : [{ value: unit, label: unit }]
  const isBase = unit === "g" || unit === "ml"

  return (
    <>
      <DrawerDialog title={entry.name} onClose={onClose} dirty={Math.round(base * 100) / 100 !== entry.amount}>
        {(close) => (
          <div className="flex flex-col gap-4">
            <div className="relative flex items-center gap-3">
              <img
                src={food?.image ?? ILLUSTRATIONS.FOOD_PLACEHOLDER}
                alt=""
                className="size-14 flex-none rounded-2xl object-cover"
              />
              <p className="m-0 flex-1 text-sm text-ink-2 tabular-nums">
                {food && `${food.nutrients.calories.toLocaleString()} kcal per ${basisText(food)}`}
              </p>
              <IconButton label="More" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <Ellipsis size={22} aria-hidden />
              </IconButton>
              {/* In the dialog itself: a menu portalled to the body would sit behind the modal. */}
              {menu && (
                <div className="absolute top-full right-0 z-10 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-popover">
                  {food && (
                    <Button
                      variant="plain"
                      size="none"
                      className={`hover:bg-surface-2 ${menuItem}`}
                      onClick={() => {
                        setMenu(false)
                        setPhoto(true)
                      }}
                    >
                      <ImagePlus size={18} aria-hidden />
                      Edit photo
                    </Button>
                  )}
                  <Button
                    variant="plain"
                    size="none"
                    className={`text-danger hover:bg-danger/10 ${menuItem}`}
                    onClick={() => {
                      close()
                      onRemove()
                    }}
                  >
                    <Trash2 size={18} aria-hidden />
                    Remove from {mealLabel}
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
              {/* Portions step by halves and show decimals; grams can also be typed. */}
              <Stepper
                label="Amount"
                value={amount}
                onChange={(v) => setAmount({ amount: v, unit })}
                min={isBase ? 1 : 0.5}
                max={10000}
                step={isBase ? 10 : 0.5}
                format={isBase ? undefined : fmt}
              />
              {/* A native select: the phone's own picker, and it works inside a modal dialog. */}
              <select
                aria-label="Unit"
                value={unit}
                onChange={(e) => {
                  const to = e.target.value as AmountUnit
                  // The same food eaten, said in the new unit.
                  const next = base / toBase(self, 1, to, units)
                  setAmount({ amount: Math.round(next * 100) / 100, unit: to })
                }}
                className="min-h-11 max-w-40 rounded-2xl border border-line bg-surface-2 px-3 text-base font-bold"
              >
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-3.5 rounded-3xl border border-line p-4 tabular-nums">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">{nutrients.calories.toLocaleString()}</span>
                <span className="text-base font-bold text-ink-2">kcal</span>
                <span className="ml-auto text-sm text-ink-2">
                  for {fmt(base)} {entry.unit}
                </span>
              </div>
              <ul className="m-0 grid list-none grid-cols-3 p-0 *:not-first:border-l *:not-first:border-line *:not-first:pl-3.5">
                {MACROS.map(({ key, label, icon: Icon, text }) => {
                  const grams = nutrients[key]
                  return (
                    <li key={key} className="flex min-w-0 flex-col">
                      <span className="text-xl font-extrabold">{grams === null ? "–" : `${fmt(grams)} g`}</span>
                      <span className="flex items-center gap-1.5 text-sm text-ink-2">
                        <Icon size={14} className={text} aria-hidden />
                        {label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <ul className="m-0 -my-1.5 list-none p-0 text-sm font-bold">
              {MICROS.filter(({ key }) => nutrients[key] !== undefined).map(({ key, label, unit: microUnit }) => (
                <li key={key} className="flex min-h-8 items-center justify-between tabular-nums">
                  {label}
                  <span>{nutrients[key] == null ? "No data" : `${fmt(nutrients[key])} ${microUnit}`}</span>
                </li>
              ))}
            </ul>

            <Button
              size="lg"
              loading={saving}
              disabled={amount <= 0}
              onClick={async () => {
                // Kept in the food's own unit, as adding it does.
                await onSave({ ...nutrients, id: entry.id, amount: Math.round(base * 100) / 100 })
                close()
              }}
            >
              Save
            </Button>
          </div>
        )}
      </DrawerDialog>
      {/* Beside the sheet, not inside it: React passes a nested dialog's close up to the outer one. */}
      {photo && food && (
        <PhotoSheet
          hasPhoto={!!food.image}
          onChange={(image) =>
            updateFood.mutate({ ...food, image }, { onError: () => toast.error("Photo not saved, try again") })
          }
          onClose={() => setPhoto(false)}
        />
      )}
    </>
  )
}
