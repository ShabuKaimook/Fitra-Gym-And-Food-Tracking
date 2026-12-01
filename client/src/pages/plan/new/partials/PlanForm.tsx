import { EditorHeader } from "@/components/EditorHeader"
import { SaveBar } from "@/components/SaveBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { usePlanForm } from "../hooks/usePlanForm"
import { PlanDetailsCard } from "./PlanDetailsCard"
import { RestCard } from "./RestCard"
import { TargetsCard } from "./TargetsCard"

const FORM_ID = "plan-form"

// Create plan (1m): what the plan is and when it runs, the default rest, then each exercise's starting
// targets day by day. Same order on every screen; wide screens (xl, 1280px+) put the first two cards side by side.
// Layout only; the state and saving live in usePlanForm.
export const PlanForm = ({ splits }: { splits: Split[] }) => {
  const f = usePlanForm(splits)
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <EditorHeader title="New plan" crumb="Gym /" backTo={ROUTE_PATHS.GYM} formId={FORM_ID} saving={f.saving} />

      <form
        id={FORM_ID}
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          f.save()
        }}
      >
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
          <PlanDetailsCard form={f} splits={splits} />
          <RestCard rest={f.rest} onChange={f.setRest} />
        </div>
        <TargetsCard form={f} />
      </form>

      <SaveBar
        formId={FORM_ID}
        backTo={ROUTE_PATHS.GYM}
        saving={f.saving}
        label="Save plan"
        status={`${f.sessions} sessions`}
      />
    </div>
  )
}
