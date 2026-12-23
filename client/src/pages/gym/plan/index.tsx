import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useExercises, usePlans, useSessions } from "@/hooks/queries/useGym"
import { NoPlanCard } from "@/pages/gym/partials/NoPlanCard"
import { doneDays, upNext } from "@/services/WorkoutService/plans"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { ActivePlan } from "./partials/ActivePlan"
import { EndPlanDialog } from "./partials/EndPlanDialog"
import { PlanList } from "./partials/PlanList"
import { PlanSection } from "./partials/PlanSection"
import { ShareDialog } from "./partials/ShareDialog"

// All plans (/gym/plans): the active one with this week's days, the ones waiting to start (soonest first) and
// finished ones, which open in place. /gym/plans/:id opens that plan. Desktop puts the two lists side by side.
const PlansPage = () => {
  const { id } = useParams()
  const plans = usePlans()
  const exercises = useExercises()
  const sessions = useSessions()
  const library = useMemo(() => new Map(exercises.data?.map((e) => [e.id, e])), [exercises.data])
  const [sharing, setSharing] = useState<TrainingPlan>()
  const [ending, setEnding] = useState<TrainingPlan>()

  if (!plans.data || !exercises.data || !sessions.data)
    return (
      <>
        <Skeleton className="h-112 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </>
    )

  const active = plans.data.find((p) => p.status === "active")
  const waiting = upNext(plans.data)
  const finished = plans.data
    .filter((p) => p.status === "finished")
    .sort((a, b) => (b.endedOn ?? "").localeCompare(a.endedOn ?? ""))
  const list = { library, openId: id, onShare: setSharing }

  return (
    <>
      <PlanSection
        title="Active"
        action={
          // With no plan, the card itself is the Start a plan call to action, so this would repeat it.
          active && (
            <Button variant="ghost" size="sm" to={ROUTE_PATHS.PLAN_NEW} className="ml-auto">
              <Plus size={15} aria-hidden />
              New plan
            </Button>
          )
        }
      >
        {active ? (
          <ActivePlan
            // key: a plan that just started opens on its own next day.
            key={`${active.id}:${active.currentWeek}:${active.nextDay}`}
            plan={active}
            done={doneDays(active, sessions.data)}
            library={library}
            onShare={() => setSharing(active)}
            onEnd={() => setEnding(active)}
          />
        ) : (
          <NoPlanCard />
        )}
      </PlanSection>

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-4">
        <PlanSection title="Up next" count={waiting.length}>
          <PlanList
            // key: a link to another plan opens the list afresh.
            key={id}
            {...list}
            label="Up next"
            plans={waiting}
            empty={{ title: "Nothing up next", description: "A new plan waits here when one is already running." }}
          />
        </PlanSection>
        <PlanSection title="Finished" count={finished.length}>
          <PlanList
            key={id}
            {...list}
            label="Finished"
            plans={finished}
            empty={{ title: "No finished plans", description: "Plans you finish or end early show up here." }}
          />
        </PlanSection>
      </div>

      {sharing && <ShareDialog plan={sharing} library={exercises.data} onClose={() => setSharing(undefined)} />}
      {ending && <EndPlanDialog plan={ending} next={waiting[0]} onClose={() => setEnding(undefined)} />}
    </>
  )
}

export default PlansPage
