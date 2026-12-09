import { Form } from "@/components/Form"
import { ROUTE_PATHS } from "@/constants/routePaths"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { usePlanForm } from "../hooks/usePlanForm"
import { PlanDetailsCard } from "./PlanDetailsCard"
import { RestCard } from "./RestCard"
import { TargetsCard } from "./TargetsCard"

// Create plan (1m): what the plan is and when it runs, the default rest, then each exercise's starting
// targets day by day. Same order on every screen; wide screens (xl, 1280px+) put the first two cards side by side.
// Layout only; the state and saving live in usePlanForm.
export const PlanForm = ({ splits }: { splits: Split[] }) => {
  const f = usePlanForm(splits)
  return (
    <Form
      form={f.form}
      id="plan-form"
      layout="wide"
      title="New plan"
      crumb="Gym /"
      backTo={ROUTE_PATHS.GYM}
      submitLabel="Save plan"
      status={`${f.sessions} sessions`}
    >
      <div className="flex flex-col gap-6">
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
          <PlanDetailsCard form={f} splits={splits} />
          <RestCard rest={f.rest} onChange={f.setRest} />
        </div>
        <TargetsCard form={f} />
      </div>
    </Form>
  )
}
