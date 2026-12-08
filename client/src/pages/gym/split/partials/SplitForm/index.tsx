import { SaveBar } from "@/components/SaveBar"
import { Card } from "@/components/Card"
import { EditorHeader } from "@/components/EditorHeader"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useExercises } from "@/hooks/queries/useGym"
import { dayLabel, dayTitle } from "@/pages/gym/split/split"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { useMemo, useState } from "react"
import { useSplitForm } from "./hooks/useSplitForm"
import { DayEditor } from "./partials/DayEditor"
import { ExercisePicker } from "./partials/ExercisePicker"
import { NewExerciseSheet } from "./partials/NewExerciseSheet"
import { PickerSheet } from "./partials/PickerSheet"
import { SplitNameField } from "./partials/SplitNameField"
import { UpdatePlansDialog } from "./partials/UpdatePlansDialog"
import { WeekRow } from "./partials/WeekRow"

const FORM_ID = "split-form"

// The split builder (wireframe 1f): name it, pick the training days, then give each day a name and
// exercises. Mobile: the exercise picker opens as a sheet. Desktop: it's docked beside the day.
// No `split`: a new one. One of the user's own: edit it. Built-in: start a copy (the built-in stays).
// Layout only; the state and saving live in useSplitForm.
export const SplitForm = ({ split }: { split?: Split }) => {
  const f = useSplitForm(split)
  const exercises = useExercises()
  const byId = useMemo(() => new Map(exercises.data?.map((e) => [e.id, e])), [exercises.data])
  const [picking, setPicking] = useState(false)
  const [creating, setCreating] = useState(false)

  const title = f.mode === "new" ? "New split" : f.mode === "copy" ? `Copy of ${split!.name}` : "Edit split"
  const label = dayLabel(f.days, f.selected)
  const picker = {
    target: dayTitle(f.days, f.selected, f.flexible),
    exercises: exercises.data,
    inDay: f.day.exerciseIds,
    onAdd: f.addExercises,
    onCustom: () => setCreating(true),
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <EditorHeader title={title} crumb="Gym /" backTo={ROUTE_PATHS.GYM} formId={FORM_ID} saving={f.saving} />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        {/* The picker sits outside the form, so Enter in its search box can't save the split. */}
        <form
          id={FORM_ID}
          className="flex min-w-0 flex-col gap-7"
          onSubmit={(e) => {
            e.preventDefault()
            f.save()
          }}
        >
          <SplitNameField value={f.name} onChange={f.setName} copyOf={f.mode === "copy" ? split!.name : undefined} />
          <WeekRow
            days={f.days}
            schedule={f.schedule}
            onSchedule={f.setSchedule}
            onToggle={f.toggleDay}
            onCount={f.setCount}
          />
          <DayEditor
            days={f.days}
            selected={f.selected}
            onSelect={f.setSelected}
            label={label}
            exercises={byId}
            onRename={f.renameDay}
            onRemove={f.removeExercise}
            onAddExercises={() => setPicking(true)}
            onCopy={f.copyDay}
            flexible={f.flexible}
          />
        </form>

        <Card as="aside" tone="muted" className="sticky top-20 flex h-[calc(100dvh-11rem)] flex-col max-lg:hidden">
          {/* key: a fresh picker (no ticks left over) for each day. */}
          <ExercisePicker key={f.selected} {...picker} />
        </Card>
      </div>

      <SaveBar
        formId={FORM_ID}
        backTo={ROUTE_PATHS.GYM}
        saving={f.saving}
        label="Save split"
        dirty={f.dirty}
        status={`${f.days.filter(Boolean).length} training days${f.flexible ? " a week" : ""}`}
      />

      {picking && <PickerSheet {...picker} onClose={() => setPicking(false)} />}
      {creating && (
        <NewExerciseSheet
          target={picker.target}
          // A new exercise goes straight into the day it was made for.
          onCreated={(exercise) => f.addExercises([exercise.id])}
          onClose={() => setCreating(false)}
        />
      )}
      {f.askingPlans && (
        <UpdatePlansDialog
          splitName={f.name.trim()}
          plans={f.plans}
          saving={f.saving}
          onSave={f.saveEdit}
          onClose={f.closePlans}
        />
      )}
    </div>
  )
}
