import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { useEndPlan } from "@/hooks/queries/useGym"
import type { TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { toast } from "react-toastify"

type Props = {
  plan: TrainingPlan
  /** The plan that starts when this one ends; undefined = none waiting. */
  next?: TrainingPlan
  onClose: () => void
}

// Asks before ending the active plan, saying what starts instead. Mount only while open.
export const EndPlanDialog = ({ plan, next, onClose }: Props) => {
  const endPlan = useEndPlan()
  return (
    <Dialog
      title="End plan early?"
      subtitle={`${plan.name} moves to Finished at week ${plan.currentWeek} of ${plan.weeks}. ${
        next ? `${next.name} starts today.` : "Nothing is up next, so you'll have no active plan."
      } Your workouts stay in History.`}
      onClose={onClose}
    >
      {(close) => (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={close}>
            Keep going
          </Button>
          <Button
            className="bg-danger hover:bg-danger/90"
            loading={endPlan.isPending}
            onClick={async () => {
              try {
                await endPlan.mutateAsync(plan.id)
                toast.success(next ? `Ended ${plan.name}, started ${next.name}` : `Ended ${plan.name}`)
                close()
              } catch {
                toast.error("Plan not ended, try again")
              }
            }}
          >
            End plan
          </Button>
        </div>
      )}
    </Dialog>
  )
}
