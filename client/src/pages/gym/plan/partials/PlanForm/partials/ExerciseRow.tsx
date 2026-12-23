import { Button } from "@/components/Button"
import { Collapse, CollapseChevron } from "@/components/Collapse"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { IconButton } from "@/components/IconButton"
import { Stepper } from "@/components/Stepper"
import { MAX_SETS } from "@/constants/exercise"
import { repRange } from "@/services/WorkoutService/plans"
import type { Exercise } from "@/services/WorkoutService/types/Workout"
import { formatRest } from "@/utils/date"
import { cn } from "cn"
import { Timer, X } from "lucide-react"
import type { ReactNode } from "react"
import type { ExerciseDraft } from "../schema"
import { RepsField } from "./RepsField"

type Props = {
  /** "Day 1": what Remove takes it out of. */
  day: string
  exercise?: Exercise
  draft: ExerciseDraft
  onChange: (change: Partial<ExerciseDraft>) => void
  onRemove: () => void
  /** The plan's default rest, in seconds. */
  defaultRest: number
  /** Below xl the fields show only while open. From xl: always. */
  open: boolean
  onToggle: () => void
}

// Table columns from xl (1280px): exercise, sets, reps, rest, remove. DaysCard's headings use them too.
export const COLUMNS = "xl:grid xl:grid-cols-[minmax(0,1fr)_8.5rem_9.5rem_8.5rem_2.25rem] xl:items-center xl:gap-x-5"

// Below xl, a settings-list row: the label on the left, the control on the right at a fixed width. From xl it's a
// table cell and the column heading names it.
const Cell = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-15 min-w-0 items-center gap-3 xl:block xl:min-h-0">
    <span className="flex-1 text-sm font-bold xl:sr-only">{label}</span>
    <div className="w-38 flex-none xl:w-auto">{children}</div>
  </div>
)

// One exercise of a day. Below xl: its own box with a summary ("3 × 8–12" and its rest) that opens to the
// fields. From xl: a table row with every field showing.
export const ExerciseRow = ({ day, exercise, draft: d, onChange, onRemove, defaultRest, open, onToggle }: Props) => {
  const name = exercise?.name ?? d.exerciseId
  const rest = d.rest ?? defaultRest

  return (
    <div
      data-exercise={d.exerciseId}
      className={cn(
        "rounded-2xl border border-line px-3.5 xl:rounded-none xl:border-0 xl:border-b xl:px-0 xl:py-4.5",
        COLUMNS,
      )}
    >
      <div className="relative flex min-w-0 items-center gap-3 py-3.5 xl:py-0">
        <ExerciseThumb src={exercise?.photo} />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-base font-extrabold tracking-tight">
            {/* Below xl this whole row opens the fields: the button stretches over it. */}
            <Button
              variant="plain"
              size="none"
              aria-expanded={open}
              onClick={onToggle}
              className="block max-w-full text-left leading-5.5 after:absolute after:inset-0 xl:hidden"
            >
              {name}
            </Button>
            <span className="block truncate max-xl:hidden">{name}</span>
          </h3>
          <div className="truncate text-xs text-ink-2 tabular-nums xl:hidden">
            {d.sets} × {repRange(d.repsMin, d.repsMax)}
          </div>
        </div>
        <span className="inline-flex flex-none items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-2 tabular-nums xl:hidden">
          <Timer size={12} aria-hidden />
          {formatRest(rest)}
          <span className="sr-only"> rest</span>
        </span>
        <CollapseChevron open={open} className="text-ink-2 xl:hidden" />
      </div>

      {/* -mx/px: room for the fields' focus outline, which the fold would clip. */}
      <Collapse
        open={open}
        alwaysOpenFrom="xl"
        className="-mx-1 xl:contents"
        innerClassName="px-1 xl:contents xl:overflow-visible"
      >
        <div className="flex flex-col border-t border-line-soft pt-1 xl:contents">
          <Cell label="Sets">
            <Stepper
              label={`${name} sets`}
              value={d.sets}
              onChange={(sets) => onChange({ sets })}
              min={1}
              max={MAX_SETS}
              className="w-full"
            />
          </Cell>
          <Cell label="Reps">
            <RepsField
              name={name}
              min={d.repsMin}
              max={d.repsMax}
              onChange={(repsMin, repsMax) => onChange({ repsMin, repsMax })}
            />
          </Cell>
          <Cell label="Rest">
            <Stepper
              label={`${name} rest`}
              value={rest}
              // Back on the default counts as not changed, so it follows the plan's rest again.
              onChange={(v) => onChange({ rest: v === defaultRest ? null : v })}
              min={15}
              max={600}
              step={15}
              format={formatRest}
              className="w-full"
            />
          </Cell>
          <Button
            variant="plain"
            size="none"
            onClick={onRemove}
            className="mt-1.5 min-h-12 gap-1.5 border-t border-line-soft text-sm font-extrabold text-ink-2 xl:hidden"
          >
            <X size={16} aria-hidden />
            Remove from {day}
          </Button>
          <IconButton label={`Remove ${name}`} onClick={onRemove} className="justify-self-end max-xl:hidden">
            <X size={18} aria-hidden />
          </IconButton>
        </div>
      </Collapse>
    </div>
  )
}
