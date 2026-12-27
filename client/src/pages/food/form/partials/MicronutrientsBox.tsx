import { Card } from "@/components/Card"
import { IconButton } from "@/components/IconButton"
import { MicroSelect } from "@/components/MicroSelect"
import { MICROS } from "@/constants/nutrients"
import type { MicroKey } from "@/services/FoodService/types/Food"
import { capAtMax, numbersOnly } from "@/utils/numbersOnly"
import { ListChecks, X } from "lucide-react"
import { useId } from "react"

/** Typed text per added micro; a key being present means its row is shown. */
export type MicroValues = Partial<Record<MicroKey, string>>

// Same cap as Energy: any one nutrient above this per food is a typo.
const MAX_AMOUNT = 10000

type Props = { values: MicroValues; onChange: (values: MicroValues) => void }

// The optional micronutrients of the new food: rows the user added, then "Add micronutrient"
// (MicroSelect). Rows stay in the order they were added.
export const MicronutrientsBox = ({ values, onChange }: Props) => {
  const idPrefix = useId()
  const inputId = (key: MicroKey) => `${idPrefix}-${key}`
  const added = (Object.keys(values) as MicroKey[]).map((key) => MICROS.find((m) => m.key === key)!)

  const add = (key: MicroKey) => onChange({ ...values, [key]: "" })
  const remove = (key: MicroKey) => {
    const rest = { ...values }
    delete rest[key]
    onChange(rest)
  }

  return (
    <Card
      as="section"
      aria-labelledby={`${idPrefix}-title`}
      className="flex flex-col px-3.5 pt-3 pb-1.5 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:border-line lg:bg-transparent lg:px-0 lg:pb-0"
    >
      <h3 id={`${idPrefix}-title`} className="m-0 flex items-center gap-1.5 pb-1 type-card-title font-bold text-ink-2">
        <ListChecks size={15} aria-hidden />
        Micronutrients
      </h3>

      {/* From lg a fixed height, button included, so adding more scrolls the list and the card stays put. */}
      <div className="lg:flex lg:h-57 lg:flex-col">
        <div className="lg:grid lg:min-h-0 lg:flex-1 lg:content-start lg:gap-x-6 lg:overflow-y-auto xl:grid-cols-2">
          {added.length === 0 && (
            <p className="m-0 py-2 text-xs text-ink-3 xl:col-span-2">
              Optional. Add the ones on the label, like fiber or sodium.
            </p>
          )}

          {added.map(({ key, label, unit, icon: Icon }) => (
            <div key={key} className="flex items-center gap-2 border-b border-line-soft py-1">
              <label htmlFor={inputId(key)} className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold">
                <Icon size={16} className="flex-none text-ink-3 lg:hidden" aria-hidden />
                <span className="truncate">{label}</span>
              </label>
              <input
                id={inputId(key)}
                name={`micros.${key}`}
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                max={MAX_AMOUNT}
                placeholder="–"
                onBeforeInput={numbersOnly}
                value={values[key]}
                onChange={capAtMax((e) => onChange({ ...values, [key]: e.target.value }))}
                className="h-10 w-24 rounded-xl border border-line bg-surface-2 px-2.5 text-right text-base font-medium tabular-nums focus-fade placeholder:text-ink-3 user-invalid:border-2 user-invalid:border-danger lg:w-18 lg:px-2"
              />
              <span className="w-6 text-xs text-ink-2">{unit}</span>
              <IconButton
                label={`Remove ${label}`}
                size="lg"
                tone="muted"
                onClick={() => remove(key)}
                className="-mr-2 lg:mr-0"
              >
                <X size={16} aria-hidden />
              </IconButton>
            </div>
          ))}
        </div>

        <MicroSelect added={added.map((m) => m.key)} onAdd={add} inputId={inputId} />
      </div>
    </Card>
  )
}
