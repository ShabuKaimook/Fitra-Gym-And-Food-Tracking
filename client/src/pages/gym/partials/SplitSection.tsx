import { Button } from "@/components/Button"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { muted } from "@/pages/home/partials/ui"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { Plus } from "lucide-react"
import { SplitsRail } from "./SplitsRail"

type Props = {
  /** undefined while loading. */
  splits: Split[] | undefined
  isPending: boolean
}

// "My splits": the title line with the saved count and New split, then the cards in a sideways rail.
export const SplitSection = ({ splits, isPending }: Props) => (
  <section aria-label="My splits" className="flex flex-col gap-2.5">
    <div className="flex items-center gap-2">
      <h2 className="m-0 type-card-title font-extrabold">My splits</h2>
      {splits && <span className={muted}>{splits.length} saved</span>}
      <Button variant="ghost" size="sm" to={ROUTE_PATHS.SPLIT_NEW} className="ml-auto">
        <Plus size={15} aria-hidden />
        New split
      </Button>
    </div>
    {isPending ? <Skeleton className="h-24 rounded-2xl lg:h-26" /> : <SplitsRail splits={splits ?? []} />}
  </section>
)
