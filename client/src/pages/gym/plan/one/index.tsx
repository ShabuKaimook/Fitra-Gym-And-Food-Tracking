import { IconButton } from "@/components/IconButton"
import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { TopBarTitle } from "@/components/TopBarTitle"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { usePlan, usePlans } from "@/hooks/queries/useGym"
import { startOfToday } from "@/utils/date"
import { ChevronLeft } from "lucide-react"
import { useParams } from "react-router-dom"
import { planDates } from "../plan"
import { EditPlanButton, EndEarlyButton, StartWorkoutButton } from "./partials/PlanActions"
import { PlanBadge, PlanDatesLine, PlanStatus } from "./partials/PlanStatus"
import { PlanTargets } from "./partials/PlanTargets"
import { ThisWeek } from "./partials/ThisWeek"

// One plan (/gym/plans/:id, wireframe 1r): where it stands, this week day by day (while it runs), and each
// day's starting targets, read-only. One column everywhere; PC adds a header row with the badge, dates and
// actions, lays the status out in one row and shows the targets as a table.
const PlanPage = () => {
  const { id = "" } = useParams()
  const plan = usePlan(id)
  // Dates need the plans before it (an upcoming plan starts when the one ahead ends).
  const plans = usePlans()

  if (plan.isPending) return <Skeleton className="mx-auto h-112 w-full max-w-5xl rounded-4xl" />
  if (!plan.data)
    return (
      <NotFound
        title="Plan not found"
        description="It may have been deleted."
        backTo={ROUTE_PATHS.PLANS}
        backLabel="All plans"
      />
    )

  const p = plan.data
  const dates = plans.data && planDates(plans.data, startOfToday()).get(p.id)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <TopBarTitle>
        <span className="text-sm text-ink-2">Gym / Plans /</span>
        <h1 className="m-0 truncate text-xl font-extrabold tracking-tight">{p.name}</h1>
      </TopBarTitle>

      <header className="page-header flex items-center gap-1 lg:hidden">
        <IconButton label="All plans" size="xl" to={ROUTE_PATHS.PLANS} className="-ml-2.5">
          <ChevronLeft size={22} aria-hidden />
        </IconButton>
        <h1 className="m-0 min-w-0 flex-1 truncate text-2xl leading-7.5 font-extrabold tracking-tight">{p.name}</h1>
        <EditPlanButton plan={p} />
      </header>

      {/* PC: the plan's state and every action in one row under the top bar's title. */}
      <div className="flex items-center gap-3 max-lg:hidden">
        <PlanBadge plan={p} />
        <PlanDatesLine plan={p} dates={dates} />
        <div className="ml-auto flex items-center gap-2">
          <EndEarlyButton plan={p} />
          <EditPlanButton plan={p} />
          <StartWorkoutButton plan={p} />
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:gap-5">
        <PlanStatus plan={p} dates={dates} />
        <StartWorkoutButton plan={p} className="min-h-11 lg:hidden" />
        {p.status === "active" && <ThisWeek plan={p} />}
        <PlanTargets plan={p} />
        <EndEarlyButton plan={p} className="self-center lg:hidden" />
      </div>
    </div>
  )
}

export default PlanPage
