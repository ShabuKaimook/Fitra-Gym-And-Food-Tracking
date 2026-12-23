import { IconButton } from "@/components/IconButton"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { planEditPath } from "@/constants/routePaths"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { CircleStop, Ellipsis, Share2, SquarePen } from "lucide-react"
import { Link } from "react-router-dom"

type Props = {
  plan: TrainingPlan
  onShare: () => void
  /** The active plan only. */
  onEnd?: () => void
  className?: string
}

// ⋯ on a plan: edit it (not once it's finished), share it, end it early (while it runs).
export const PlanMenu = ({ plan, onShare, onEnd, className }: Props) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <IconButton label={`More for ${plan.name}`} size="xl" className={className}>
        <Ellipsis size={20} aria-hidden />
      </IconButton>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      {plan.status !== "finished" && (
        <DropdownMenuItem asChild>
          <Link to={planEditPath(plan.id)}>
            <SquarePen size={17} aria-hidden />
            Edit plan
          </Link>
        </DropdownMenuItem>
      )}
      <DropdownMenuItem onSelect={onShare}>
        <Share2 size={17} aria-hidden />
        Share plan
      </DropdownMenuItem>
      {onEnd && (
        <DropdownMenuItem variant="destructive" onSelect={onEnd}>
          <CircleStop size={17} aria-hidden />
          End plan early
        </DropdownMenuItem>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)
