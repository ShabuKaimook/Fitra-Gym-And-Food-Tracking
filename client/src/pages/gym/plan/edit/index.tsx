import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { planCopyPath, ROUTE_PATHS } from "@/constants/routePaths"
import { useExercises, usePlan } from "@/hooks/queries/useGym"
import { useParams } from "react-router-dom"
import { PlanForm } from "../partials/PlanForm"
import { fromPlan } from "../partials/PlanForm/sources"

// Edit plan (/gym/plans/:id/edit): the New plan form filled in. A finished plan can't change, only be used again.
const PlanEditPage = () => {
  const { id = "" } = useParams()
  const plan = usePlan(id)
  const exercises = useExercises()

  if (plan.isPending || !exercises.data) return <Skeleton className="mx-auto h-112 w-full max-w-6xl rounded-4xl" />
  if (!plan.data)
    return (
      <NotFound
        title="Plan not found"
        description="It may have been deleted, or the link is wrong."
        backTo={ROUTE_PATHS.PLANS}
        backLabel="All plans"
      />
    )
  if (plan.data.status === "finished")
    return (
      <NotFound
        title="This plan is finished"
        description="It stays as it was. Use it again to change a copy."
        backTo={planCopyPath(id)}
        backLabel="Use again"
      />
    )
  // key: the form copies the plan into its state once, so a different plan needs a fresh form.
  return <PlanForm key={plan.data.id} source={fromPlan(plan.data)} library={exercises.data} plan={plan.data} />
}

export default PlanEditPage
