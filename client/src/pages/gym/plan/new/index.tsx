import { Skeleton } from "@/components/Skeleton"
import { useExercises, usePlans, useRecommendedPlans } from "@/hooks/queries/useGym"
import { useEffect } from "react"
import { useLocation, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { PlanForm } from "../partials/PlanForm"
import { copyOf, EMPTY, fromRecommended } from "../partials/PlanForm/sources"
import { fromShareHash } from "../share"

// New plan (/gym/plans/new): empty, from a ready-made plan, or a copy of an old one (?from=<plan id>). A share link
// carries its plan after the #; that one comes first.
const PlanNewPage = () => {
  const plans = usePlans()
  const recommended = useRecommendedPlans()
  const exercises = useExercises()
  const { hash } = useLocation()
  const [params] = useSearchParams()

  if (!plans.data || !recommended.data || !exercises.data)
    return <Skeleton className="mx-auto h-112 w-full max-w-6xl rounded-4xl" />

  const from = params.get("from")
  const mine = plans.data.map(copyOf)
  const shared = fromShareHash(hash, exercises.data)
  const copy = mine.find((p) => p.key === `plan:${from}`)
  return (
    <>
      {hash && !shared && <BadLink />}
      <PlanForm
        // Another link or plan to copy opens a fresh form.
        key={`${from}${hash}`}
        source={shared ?? copy ?? EMPTY}
        library={exercises.data}
        startFrom={{
          sources: [...(shared ? [shared] : []), EMPTY, ...recommended.data.map(fromRecommended)],
          plans: mine,
        }}
      />
    </>
  )
}

// Says once that the share link couldn't be read; the form then starts empty.
const BadLink = () => {
  useEffect(() => {
    // toastId: one toast, however often this runs.
    toast.error("This share link is broken. Ask for a new one.", { toastId: "bad-share-link" })
  }, [])
  return null
}

export default PlanNewPage
