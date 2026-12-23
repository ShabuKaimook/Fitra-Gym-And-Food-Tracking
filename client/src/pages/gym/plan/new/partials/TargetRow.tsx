import { MAX_SETS } from "@/constants/exercise"
import { cn } from "cn"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { inputBase } from "@/components/Form"
import { IconButton } from "@/components/IconButton"
import { Stepper } from "@/components/Stepper"
import { ToggleChipGroup } from "@/components/ToggleChip/ToggleChipGroup"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatRest } from "@/utils/date"
import type { Exercise, PlanRest } from "@/services/WorkoutService/types/Workout"
import { ChevronDown, RotateCcw, Timer } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import type { TargetDraft } from "../hooks/usePlanForm"
import { TARGET_COLUMNS } from "./TargetsCard"

type Props = {
  id: string
  /** Where this row's fields live in the form's values ("drafts.0:bench"), so a failed Save can find them. */
  path: string
  exercise?: Exercise
  target: TargetDraft
  onChange: (change: Partial<TargetDraft>) => void
  rest: PlanRest
  /** Phones: the fields show only while open. Desktop: always. */
  open: boolean
  onToggle: () => void
}

const box = `${inputBase} min-h-11 text-center text-base font-extrabold`

// Below xl, a settings-list row: the label on the left, the control on the right at a fixed width (wireframe
// option 1). From xl it's a table cell and the column heading names it.
const Cell = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div
    className={cn(
      "flex min-h-15 min-w-0 items-center gap-3 border-b border-line-soft py-2 last:border-b-0 xl:block xl:min-h-0 xl:border-0 xl:py-0",
      className,
    )}
  >
    <span className="flex-1 text-sm font-bold text-ink xl:sr-only">{label}</span>
    <div className="w-44 flex-none xl:w-auto">{children}</div>
  </div>
)

// The rep range as a dropdown of the usual ranges (rows below xl); Custom adds the "8 – 12" field under it.
const RepsSelect = ({
  name,
  path,
  min,
  max,
  onChange,
}: {
  name: string
  path: string
  min: string
  max: string
  onChange: (min: string, max: string) => void
}) => {
  const preset = PRESETS.findIndex(([a, b]) => a === min && b === max)
  const [custom, setCustom] = useState(preset < 0)
  return (
    <div className="flex flex-col gap-2">
      <Select
        value={custom ? "custom" : String(preset)}
        onValueChange={(v) => {
          if (v === "custom") return setCustom(true)
          setCustom(false)
          const [lo, hi] = PRESETS[Number(v)]
          onChange(lo, hi)
        }}
      >
        <SelectTrigger
          aria-label={`${name} reps`}
          className="relative justify-center font-extrabold [&>svg]:absolute [&>svg]:right-3"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={6}>
          {PRESETS.map(([a, b], i) => (
            <SelectItem key={a} value={String(i)}>
              {a}–{b} reps
            </SelectItem>
          ))}
          <SelectItem value="custom">Custom</SelectItem>
        </SelectContent>
      </Select>
      {custom && <RepsRange name={name} path={path} min={min} max={max} onChange={onChange} />}
    </div>
  )
}

// The rep range as one field that reads like the plan does, "8 – 12": two bare number boxes inside one
// input-shaped frame. The frame takes the focus outline, and turns red when the low end is above the high end.
const RepsRange = ({
  name,
  path,
  min,
  max,
  onChange,
}: {
  name: string
  path: string
  min: string
  max: string
  onChange: (min: string, max: string) => void
}) => {
  const backwards = Number(min) > Number(max) && max !== ""
  const part =
    "w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-center text-base font-extrabold tabular-nums outline-none placeholder:text-ink-3"
  return (
    <div
      className={cn(
        "flex min-h-11 items-center rounded-2xl border bg-surface-2 px-3 outline-2 outline-transparent transition-[outline-color] duration-300 has-focus-visible:outline-primary",
        backwards ? "border-2 border-danger" : "border-line",
      )}
    >
      <input
        className={part}
        name={`${path}.repsMin`}
        aria-label={`${name} reps, from`}
        aria-invalid={backwards || undefined}
        inputMode="numeric"
        maxLength={3}
        value={min}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""), max)}
      />
      <span className="flex-none px-1 text-base font-bold text-ink-3" aria-hidden>
        –
      </span>
      <input
        className={part}
        name={`${path}.repsMax`}
        aria-label={`${name} reps, to`}
        aria-invalid={backwards || undefined}
        inputMode="numeric"
        maxLength={3}
        value={max}
        onChange={(e) => onChange(min, e.target.value.replace(/\D/g, ""))}
      />
    </div>
  )
}

// The usual rep ranges, one tap each; Custom opens the "8 – 12" field for anything else.
const PRESETS = [
  ["3", "5"],
  ["6", "8"],
  ["8", "12"],
  ["12", "15"],
  ["15", "20"],
] as const

const RepsPicker = ({
  name,
  path,
  min,
  max,
  onChange,
}: {
  name: string
  path: string
  min: string
  max: string
  onChange: (min: string, max: string) => void
}) => {
  const preset = PRESETS.findIndex(([a, b]) => a === min && b === max)
  // Custom stays open while you type, even if what you type matches a preset.
  const [custom, setCustom] = useState(preset < 0)
  const field = useRef<HTMLDivElement>(null)
  const chip = "min-h-11 justify-center xl:min-h-9"
  return (
    <div className="flex flex-col gap-2">
      <ToggleChipGroup
        mode="single"
        label={`${name} reps`}
        className="grid grid-cols-3 gap-2 xl:gap-1.5"
        value={custom ? "custom" : String(preset)}
        options={[
          ...PRESETS.map(([a, b], i) => ({
            value: String(i),
            label: `${a}–${b}`,
            className: chip,
            onSelect: () => {
              setCustom(false)
              onChange(a, b)
            },
          })),
          {
            value: "custom",
            label: "Custom",
            className: cn(chip, !custom && "border-dashed border-ink-3"),
            onSelect: () => {
              setCustom(true)
              // After the field renders: straight to typing the low end, replacing what's there.
              setTimeout(() => {
                const input = field.current?.querySelector("input")
                input?.focus()
                input?.select()
              })
            },
          },
        ]}
      />
      {custom && (
        <div ref={field}>
          <RepsRange name={name} path={path} min={min} max={max} onChange={onChange} />
        </div>
      )}
    </div>
  )
}

// One exercise's targets. Phones: a summary row ("3 × 8–12, 60 kg" and its rest) that opens to the fields.
// Desktop: a table row with every field showing (the fields box turns into the row's cells).
export const TargetRow = ({ id, path, exercise, target: t, onChange, rest, open, onToggle }: Props) => {
  const name = exercise?.name ?? id
  const unit = exercise?.weightUnit
  const restDefault = rest.seconds
  const restNow = t.rest ?? restDefault
  const restChanged = t.rest !== null
  const weight = !unit ? "" : unit === "level" ? `, level ${t.weight}` : `, ${t.weight} ${unit}`
  const summary = `${t.sets} × ${t.repsMin}–${t.repsMax}${t.weight ? weight : ""}`

  return (
    <div
      data-exercise={id}
      className={`border-b border-line-soft py-4 last:border-b-0 xl:grid xl:items-center xl:gap-x-5 xl:py-4 ${TARGET_COLUMNS}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ExerciseThumb src={exercise?.photo} />
        <div className="min-w-0 flex-1">
          <div className="truncate type-body font-extrabold">{name}</div>
          <div className="truncate text-xs text-ink-2 tabular-nums xl:hidden">{summary}</div>
        </div>
        <span
          className={`inline-flex flex-none items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums xl:hidden ${
            restChanged ? "bg-primary-50 text-primary-ink" : "bg-surface-2 text-ink-2"
          }`}
        >
          <Timer size={12} aria-hidden />
          {formatRest(restNow)}
          <span className="sr-only"> rest</span>
        </span>
        <IconButton
          label={`${open ? "Hide" : "Edit"} ${name} targets`}
          aria-expanded={open}
          onClick={onToggle}
          className="-mr-2 xl:hidden"
        >
          <ChevronDown size={18} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </IconButton>
      </div>

      <div className={`${open ? "flex" : "hidden"} flex-col pt-2 xl:contents`}>
        <Cell label="Sets">
          <Stepper
            label={`${name} sets`}
            value={t.sets}
            onChange={(sets) => onChange({ sets })}
            min={1}
            max={MAX_SETS}
            className="w-full"
          />
        </Cell>
        {/* Rows: a dropdown. Table (xl): the chips, one tap each. */}
        <Cell label="Reps" className="xl:hidden">
          <RepsSelect
            name={name}
            path={path}
            min={t.repsMin}
            max={t.repsMax}
            onChange={(repsMin, repsMax) => onChange({ repsMin, repsMax })}
          />
        </Cell>
        <div className="max-xl:hidden">
          <RepsPicker
            name={name}
            path={path}
            min={t.repsMin}
            max={t.repsMax}
            onChange={(repsMin, repsMax) => onChange({ repsMin, repsMax })}
          />
        </div>
        <Cell label={unit && unit !== "level" ? `Start weight (${unit})` : "Start weight"}>
          {unit ? (
            <input
              className={box}
              name={`${path}.weight`}
              aria-label={`${name} start weight${unit === "level" ? ", level" : `, ${unit}`}`}
              inputMode="decimal"
              placeholder={unit === "level" ? "Level" : unit}
              value={t.weight}
              onChange={(e) => onChange({ weight: e.target.value.replace(",", ".") })}
            />
          ) : (
            <span className="flex min-h-11 items-center text-sm text-ink-3">Bodyweight</span>
          )}
        </Cell>
        <Cell label="Rest">
          <div className="flex items-center gap-1">
            <Stepper
              label={`${name} rest`}
              value={restNow}
              // Back on the default counts as not changed, so it follows the plan's rest again.
              onChange={(v) => onChange({ rest: v === restDefault ? null : v })}
              min={15}
              max={600}
              step={15}
              format={formatRest}
              tone={restChanged ? "changed" : "default"}
              className="min-w-0 flex-1"
            />
            {restChanged ? (
              <IconButton
                label={`Use the default rest for ${name}`}
                size="sm"
                tone="muted"
                onClick={() => onChange({ rest: null })}
              >
                <RotateCcw size={14} aria-hidden />
              </IconButton>
            ) : (
              <span className="hidden size-8 flex-none xl:block" aria-hidden />
            )}
          </div>
        </Cell>
      </div>
    </div>
  )
}
