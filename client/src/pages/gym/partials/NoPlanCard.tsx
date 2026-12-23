import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { muted } from "@/pages/home/partials/ui"
import { Plus } from "lucide-react"

// No plan running: dashed like Home's "Not recorded" tiles, an empty slot waiting to be filled.
export const NoPlanCard = () => (
  <Card tone="dashed" className="flex min-w-0 flex-col items-start gap-2">
    <div className="flex flex-col gap-0.5">
      <h3 className="m-0 text-sm leading-6 font-extrabold tracking-tight text-ink-2">No active plan</h3>
      <p className={`${muted} m-0`}>A plan is your training days, repeated for a number of weeks.</p>
    </div>
    <Button variant="soft" size="sm" to={ROUTE_PATHS.PLAN_NEW}>
      <Plus size={13} aria-hidden />
      Start a plan
    </Button>
  </Card>
)
