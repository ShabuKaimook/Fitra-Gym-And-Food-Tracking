import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { Field, input } from "@/components/Form"
import { IconButton } from "@/components/IconButton"
import { MicroSelect } from "@/components/MicroSelect"
import { MICROS } from "@/constants/nutrients"
import type { Goals, MicroKey } from "@/services/FoodService/types/Food"
import { capAtMax, numbersOnly } from "@/utils/numbersOnly"
import { Trash2 } from "lucide-react"
import { useId, useState, type ChangeEvent } from "react"
import { fromDraft, toDraft, type GoalsDraft } from "../goals"

type Props = {
  goals: Goals
  /** Said first under the title, e.g. which days a change reaches. */
  note?: string
  saving: boolean
  onSave: (goals: Goals) => Promise<unknown>
  onClose: () => void
}

// The draft as one string, to tell whether anything was changed. An added micro left blank changes nothing.
const snapshot = (d: GoalsDraft) =>
  JSON.stringify([d.calories, d.protein, d.carbs, d.fat, ...MICROS.map((m) => d.micros[m.key] ?? "")])

const number = { type: "number", inputMode: "numeric", onBeforeInput: numbersOnly, min: 0, className: input } as const

// Every goal is optional: blank = not tracked. Micros are added from a list and removed in delete mode.
export const GoalsDialog = ({ goals, note, saving, onSave, onClose }: Props) => {
  const [draft, setDraft] = useState(() => toDraft(goals))
  const [deleting, setDeleting] = useState(false)
  const idPrefix = useId()
  const inputId = (key: MicroKey) => `${idPrefix}-${key}`
  const added = MICROS.filter((m) => draft.micros[m.key] !== undefined)

  const set = (key: "calories" | "protein" | "carbs" | "fat") =>
    capAtMax((e: ChangeEvent<HTMLInputElement>) => setDraft((d) => ({ ...d, [key]: e.target.value })))
  const setMicro = (key: MicroKey, value: string | undefined) =>
    setDraft((d) => {
      const micros = { ...d.micros, [key]: value }
      if (value === undefined) delete micros[key]
      return { ...d, micros }
    })

  return (
    <Dialog
      title="Edit goals"
      subtitle={`Leave a field blank to stop tracking it.${note ? ` ${note}` : ""}`}
      onClose={onClose}
      dirty={snapshot(draft) !== snapshot(toDraft(goals))}
    >
      {(close) => (
        <form
          className="flex min-h-0 flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault()
            await onSave(fromDraft(draft, goals))
            close()
          }}
        >
          {/* Only the fields scroll, so Save stays in reach. The padding (taken back by the margin) is room for a
              field's focus outline, which a scroll box would cut off.
              data-scroll-area: lets the wheel work while the dialog locks the page. */}
          <div
            data-scroll-area
            className="-m-1 flex min-h-24 scroll-py-1 flex-col gap-3 overflow-y-auto overscroll-contain p-1"
          >
            <Field label="Calories" unit="kcal">
              <input {...number} max={20000} value={draft.calories} onChange={set("calories")} />
            </Field>
            <div className="grid grid-cols-3 gap-2">
              {(["protein", "carbs", "fat"] as const).map((key) => (
                <Field key={key} label={key[0].toUpperCase() + key.slice(1)} unit="g">
                  <input {...number} max={2000} value={draft[key]} onChange={set(key)} />
                </Field>
              ))}
            </div>

            <div className="flex min-h-9 items-center justify-between border-t border-line pt-2">
              <span className="text-sm font-extrabold">Micronutrients</span>
              {added.length > 0 &&
                (deleting ? (
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(false)}>
                    Done
                  </Button>
                ) : (
                  <IconButton label="Delete micronutrients" tone="muted" onClick={() => setDeleting(true)}>
                    <Trash2 size={16} aria-hidden />
                  </IconButton>
                ))}
            </div>
            {added.length === 0 ? (
              <p className="m-0 text-sm text-ink-2 italic">No micronutrient tracking</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {added.map(({ key, label, unit }) => (
                  <div key={key} className="flex items-end gap-1">
                    <div className="min-w-0 flex-1">
                      <Field label={label} unit={unit}>
                        <input
                          {...number}
                          id={inputId(key)}
                          max={100000}
                          value={draft.micros[key]}
                          onChange={capAtMax((e) => setMicro(key, e.target.value))}
                        />
                      </Field>
                    </div>
                    {deleting && (
                      <IconButton
                        label={`Delete ${label}`}
                        className="mb-1 text-danger"
                        onClick={() => setMicro(key, undefined)}
                      >
                        <Trash2 size={16} aria-hidden />
                      </IconButton>
                    )}
                  </div>
                ))}
              </div>
            )}
            <MicroSelect added={added.map((m) => m.key)} onAdd={(key) => setMicro(key, "")} inputId={inputId} />
          </div>

          <Button type="submit" loading={saving}>
            Save
          </Button>
        </form>
      )}
    </Dialog>
  )
}
