import { Button } from "@/components/Button"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { Play, SquarePen } from "lucide-react"

// What can be done with the plan: start today's workout and end it early while it runs; edit it until it's
// finished. A finished plan has nothing to do. Each is its own piece so the page can place them: PC puts
// all three in the header row; phones put Edit in the header, Start under the status, End early last.
// shortcut: none of these do anything yet; Edit opens the New plan form filled in (and asks whether a
// change applies to that day or every one after, see ai-docs/todo.md); Start opens the workout (1g).

type Props = { plan: TrainingPlan; className?: string }

export const StartWorkoutButton = ({ plan, className }: Props) =>
  plan.status === "active" ? (
    <Button size="sm" className={className}>
      <Play size={14} aria-hidden />
      Start today's workout
    </Button>
  ) : null

export const EditPlanButton = ({ plan, className }: Props) =>
  plan.status === "finished" ? null : (
    <Button variant="outline" size="sm" className={className}>
      <SquarePen size={14} aria-hidden />
      Edit<span className="max-lg:sr-only"> plan</span>
    </Button>
  )

export const EndEarlyButton = ({ plan, className }: Props) =>
  plan.status === "active" ? (
    <Button variant="ghost" size="sm" className={`text-danger hover:bg-danger/10 ${className ?? ""}`}>
      End plan early
    </Button>
  ) : null
