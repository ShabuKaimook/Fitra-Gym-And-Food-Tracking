import { PageHeader } from "@/components/PageHeader"
import { usePlans } from "@/hooks/queries/useGym"
import { GymTabs } from "@/pages/gym/partials/GymTabs"
import { PlanSection } from "@/pages/gym/partials/PlanSection"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { startOfToday } from "@/utils/date"
import { formatPlanDates, planDates } from "./plan"
import { FinishedSection } from "./partials/FinishedSection"
import { UpNextSection } from "./partials/UpNextSection"

// All plans (wireframe 1q): the active plan, the ones waiting to start (in start order) and finished ones.
// Same order on every screen; desktop puts Up next and Finished side by side.
// shortcut: rows don't open anything yet; link each to the One plan page (1r) once it's built.
const PlansPage = () => {
  const plans = usePlans()
  const all = plans.data ?? []
  const active = all.find((p) => p.status === "active") ?? null
  const upcoming = all.filter((p) => p.status === "upcoming")
  const finished = all.filter((p) => p.status === "finished")
  const dates = planDates(all, startOfToday())
  const shown = (p: TrainingPlan, endedEarly = false) => {
    const d = dates.get(p.id)
    return d && formatPlanDates(d, endedEarly)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader title="Plans" crumb="Gym /" />
      <GymTabs />

      <PlanSection
        title="Active"
        plan={active}
        isPending={plans.isPending}
        dates={active ? shown(active) : undefined}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-4">
        <UpNextSection plans={upcoming} isPending={plans.isPending} dates={(p) => shown(p)} />
        <FinishedSection plans={finished} isPending={plans.isPending} dates={shown} />
      </div>
    </div>
  )
}

export default PlansPage
