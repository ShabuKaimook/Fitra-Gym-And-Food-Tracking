import { NotFound } from "@/components/NotFound"
import { Skeleton } from "@/components/Skeleton"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useSplits } from "@/hooks/queries/useGym"
import { Layers } from "lucide-react"
import { PlanForm } from "./partials/PlanForm"

// Create plan (/gym/plans/new, wireframe 1m). A plan runs one of the user's splits, so it needs one first.
const PlanNewPage = () => {
  const splits = useSplits()
  if (splits.data?.length) return <PlanForm splits={splits.data} />
  if (splits.isPending) return <Skeleton className="mx-auto h-112 w-full max-w-5xl rounded-4xl" />
  return (
    <NotFound
      icon={<Layers size={40} aria-hidden className="text-ink-3" />}
      title="Make a split first"
      description="A plan runs one of your splits for a set number of weeks."
      backTo={ROUTE_PATHS.SPLIT_NEW}
      backLabel="New split"
    />
  )
}

export default PlanNewPage
