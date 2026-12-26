import { Button } from "@/components/Button"
import { GoalsDialog } from "@/pages/food/partials/GoalsDialog"
import { GOALS } from "@/services/mockData"
import { useState } from "react"
import { Caption } from "../../design-system/partials/Section"
import { Block } from "./Block"

export const GoalsDemo = () => {
  const [open, setOpen] = useState(false)
  const [goals, setGoals] = useState(GOALS)
  return (
    <>
      <Block name="GoalsDialog" from="pages/food/partials/GoalsDialog">
        <Button className="self-start" onClick={() => setOpen(true)}>
          Edit goals
        </Button>
        <Caption>
          Saved: {goals.calories ?? "–"} kcal, {Object.keys(goals.micros).length} micros
        </Caption>
      </Block>
      {open && (
        <GoalsDialog
          goals={goals}
          saving={false}
          onSave={async (next) => setGoals(next)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
