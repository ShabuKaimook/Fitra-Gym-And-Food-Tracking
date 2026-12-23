import { ExercisePickerSheet } from "@/components/ExercisePickerSheet"
import { Form } from "@/components/Form"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { daysAWeek } from "@/pages/gym/plan/plan"
import { editFromWeek } from "@/services/WorkoutService/plans"
import type { Exercise, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Info } from "lucide-react"
import { useMemo, useState, type ComponentProps } from "react"
import { usePlanForm, type PlanSource } from "./hooks/usePlanForm"
import { DaysCard } from "./partials/DaysCard"
import { NewExerciseSheet } from "./partials/NewExerciseSheet"
import { PlanDetailsCard } from "./partials/PlanDetailsCard"
import { RestCard } from "./partials/RestCard"
import { StartFrom } from "./partials/StartFrom"

type Props = {
  /** What it opens with. */
  source: PlanSource
  /** The exercise library. */
  library: Exercise[]
  /** The plan being edited; without it, a new one. */
  plan?: TrainingPlan
  /** New plans only: what else to start from. */
  startFrom?: Omit<ComponentProps<typeof StartFrom>, "form">
}

// When changed days of a running plan take effect.
const daysNote = (plan: TrainingPlan) => {
  const from = editFromWeek(plan)
  return from > plan.weeks
    ? `This is the last week, so changes to the days only count if you make the plan longer.`
    : from > plan.currentWeek
      ? `Changes to the days start in week ${from}. This week stays as it is.`
      : null
}

// New plan and Edit plan: what the plan is and when it runs, the default rest, then its days with their exercises.
// Wide screens (xl, 1280px+) put the first two cards side by side, equally tall.
// Layout only; the state and saving live in usePlanForm.
export const PlanForm = ({ source, library, plan, startFrom }: Props) => {
  const f = usePlanForm(source, library, plan)
  const [picking, setPicking] = useState(false)
  const [creating, setCreating] = useState(false)
  // A shared plan's own exercises aren't in the library until it's saved.
  const exercises = useMemo(
    () => new Map([...(f.source.exercises ?? []), ...library].map((e) => [e.id, e])),
    [f.source.exercises, library],
  )
  const target = [`Day ${f.selected + 1}`, f.day.name.trim()].filter(Boolean).join(", ")
  const note = plan?.status === "active" ? daysNote(plan) : null

  return (
    <>
      <Form
        form={f.form}
        id="plan-form"
        layout="wide"
        mode={plan ? "edit" : "create"}
        title={plan ? "Edit plan" : "New plan"}
        crumb="Gym /"
        backTo={ROUTE_PATHS.PLANS}
        submitLabel="Save plan"
        status={daysAWeek(f.days.length)}
      >
        <div className="flex flex-col gap-6">
          {startFrom && <StartFrom form={f} {...startFrom} />}
          <div className="flex flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,1fr)_24rem]">
            <PlanDetailsCard form={f} />
            <RestCard rest={f.rest} onChange={f.setRest} />
            <div className="flex min-w-0 flex-col gap-3 xl:col-span-2">
              {note && (
                <p className="m-0 flex items-start gap-2 text-sm text-ink-2">
                  <Info size={16} aria-hidden className="mt-0.5 flex-none text-ink-3" />
                  {note}
                </p>
              )}
              <DaysCard form={f} exercises={exercises} onAddExercises={() => setPicking(true)} />
            </div>
          </div>
        </div>
      </Form>

      {/* Outside the form: the new exercise sheet has a form of its own. */}
      {picking && (
        <ExercisePickerSheet
          target={target}
          exercises={library}
          inDay={f.day.exercises.map((e) => e.exerciseId)}
          onAdd={f.addExercises}
          onCustom={() => setCreating(true)}
          onClose={() => setPicking(false)}
          className="lg:m-auto lg:h-[90dvh] lg:max-w-3xl lg:rounded-4xl"
        />
      )}
      {creating && (
        <NewExerciseSheet
          target={target}
          // A new exercise goes straight into the day it was made for.
          onCreated={(exercise) => f.addExercises([exercise.id])}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  )
}
