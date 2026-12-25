import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { DayRail } from "@/components/DayRail"
import { Dialog } from "@/components/Dialog"
import { input } from "@/components/Form"
import { IconButton } from "@/components/IconButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { countOf } from "@/pages/gym/plan/plan"
import type { Exercise } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { CopyPlus, Plus, Trash2 } from "lucide-react"
import { useId, useState, type ReactNode } from "react"
import type { PlanFormState } from "../hooks/usePlanForm"
import { MAX_DAYS } from "../schema"
import { CopyDayDialog } from "./CopyDayDialog"
import { COLUMNS, ExerciseRow } from "./ExerciseRow"

type Props = {
  form: PlanFormState
  exercises: Map<string, Exercise>
  /** Opens the exercise picker for the day. */
  onAddExercises: () => void
}

// An icon beside the day's name, with its name as a tooltip (mouse and keyboard; phones read the aria-label).
const DayAction = ({
  label,
  className,
  children,
  ...props
}: {
  label: string
  className: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <IconButton label={label} size="xl" className={cn("flex-none rounded-2xl", className)} {...props}>
        {children}
      </IconButton>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
)

// The plan's days: a tab each, then the selected one's name and exercises with their sets, reps and rest.
export const DaysCard = ({ form: f, exercises, onAddExercises }: Props) => {
  const nameId = useId()
  const [asking, setAsking] = useState<"copy" | "remove">()
  const label = `Day ${f.selected + 1}`
  const { day } = f
  const path = `days.${f.selected}`

  // Below xl one exercise is open at a time, the first to start with. Kept with its day: another day starts fresh.
  const [open, setOpen] = useState<{ day: number; id?: string }>()
  const openId = open?.day === f.selected ? open.id : day.exercises[0]?.exerciseId

  const remove = () => {
    f.removeDay()
    setOpen(undefined)
  }

  return (
    <Card as="section" aria-labelledby="days-title" className="flex min-w-0 flex-col gap-4 p-5 lg:p-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-6">
        <h2 id="days-title" className="m-0 flex-none type-card-title font-extrabold">
          Days plan
        </h2>
        {/* Phones: the tabs run to the card's edge, so a cut-off one shows there's more; the last one stops at its padding. */}
        <div className="min-w-0 flex-1">
          <DayRail
            names={f.days.map((d) => d.name)}
            selected={f.selected}
            onSelect={f.setSelected}
            onAdd={f.days.length < MAX_DAYS ? f.addDay : undefined}
            className="max-lg:-mr-5"
            rowClassName="max-lg:pr-5"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5 xl:flex-row xl:items-center xl:gap-3 xl:border-t xl:border-line-soft xl:pt-4">
        <label htmlFor={nameId} className="text-sm font-bold text-ink-2">
          {label} name
        </label>
        <div className="flex items-center gap-2 xl:gap-3">
          <input
            id={nameId}
            className={`${input} font-bold xl:w-72`}
            name={`${path}.name`}
            maxLength={40}
            placeholder={label}
            value={day.name}
            onChange={(e) => f.renameDay(e.target.value)}
          />
          <DayAction
            label={`Copy ${label} to other days`}
            className="bg-primary-50 text-primary-ink hover:bg-primary-100"
            onClick={() => setAsking("copy")}
          >
            <CopyPlus size={19} aria-hidden />
          </DayAction>
          <DayAction
            label={`Delete ${label}`}
            className="border border-line"
            // A plan needs a day.
            disabled={f.days.length === 1}
            onClick={() => (day.exercises.length > 0 ? setAsking("remove") : remove())}
          >
            <Trash2 size={19} aria-hidden />
          </DayAction>
        </div>
      </div>

      {day.exercises.length === 0 ? (
        <p className="m-0 py-4 text-center type-body text-ink-2">No exercises on {label} yet</p>
      ) : (
        <div role="group" aria-label={`${label} exercises`} className="flex flex-col gap-3 max-lg:-mx-1 xl:gap-0">
          <div
            className={cn("border-b border-line-soft pb-2.5 text-xs font-bold text-ink-2 max-xl:hidden", COLUMNS)}
            aria-hidden
          >
            {["Exercise", "Sets", "Reps", "Rest"].map((heading) => (
              <span key={heading}>{heading}</span>
            ))}
          </div>
          {day.exercises.map((e, i) => (
            <ExerciseRow
              key={e.exerciseId}
              day={label}
              exercise={exercises.get(e.exerciseId)}
              draft={e}
              onChange={(change) => f.setExercise(i, change)}
              onRemove={() => f.removeExercise(i)}
              defaultRest={f.rest.seconds}
              open={openId === e.exerciseId}
              onToggle={() => setOpen({ day: f.selected, id: openId === e.exerciseId ? undefined : e.exerciseId })}
            />
          ))}
        </div>
      )}

      <Button
        variant="ghost"
        data-field={`${path}.exercises`}
        onClick={onAddExercises}
        className="self-center hover:bg-transparent"
      >
        <Plus size={16} aria-hidden />
        Add exercises
      </Button>

      {asking === "copy" && (
        <CopyDayDialog days={f.days} from={f.selected} onCopy={f.copyDay} onClose={() => setAsking(undefined)} />
      )}
      {asking === "remove" && (
        <Dialog
          title={`Delete ${label}?`}
          subtitle={`It has ${countOf(day.exercises.length, "exercise")}. The days after it move up.`}
          onClose={() => setAsking(undefined)}
        >
          {(close) => (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button
                className="bg-danger hover:bg-danger/90"
                onClick={() => {
                  close()
                  remove()
                }}
              >
                Delete
              </Button>
            </div>
          )}
        </Dialog>
      )}
    </Card>
  )
}
