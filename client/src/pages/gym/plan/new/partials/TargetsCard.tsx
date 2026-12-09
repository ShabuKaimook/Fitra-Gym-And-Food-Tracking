import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { DayTabs } from "@/components/DayTabs"
import { splitEditPath } from "@/constants/routePaths"
import { useExercises } from "@/hooks/queries/useGym"
import { dayTitle } from "@/pages/gym/split/split"
import { useMemo, useState } from "react"
import { draftKey, type usePlanForm } from "../hooks/usePlanForm"
import { TargetRow } from "./TargetRow"

type Props = { form: ReturnType<typeof usePlanForm> }

// Table columns from xl (1280px): exercise, sets, reps, start weight, rest. TargetRow uses the same template.
// Below xl the columns are too narrow for the rep chips, so tablets and small laptops get the phone rows.
export const TARGET_COLUMNS = "xl:grid-cols-[minmax(12rem,1fr)_8rem_minmax(0,20rem)_7.5rem_10rem]"

// Each training day's exercises with their starting sets, reps, weight and rest. Phones: one row open at a
// time (the first to start). Desktop: a table, every row open.
export const TargetsCard = ({ form: f }: Props) => {
  const exercises = useExercises()
  const byId = useMemo(() => new Map(exercises.data?.map((e) => [e.id, e])), [exercises.data])
  const day = f.days[f.day]
  const ids = day?.exerciseIds ?? []
  // Keyed by day: a new day starts with its first exercise open.
  const [open, setOpen] = useState<{ day: number; id: string | null }>({ day: f.day, id: ids[0] ?? null })
  // A failed Save on this row's boxes opens it (adjusting state while rendering, the way React documents it).
  const [seenReveal, setSeenReveal] = useState<string>()
  if (f.revealRow !== seenReveal) {
    setSeenReveal(f.revealRow)
    if (f.revealRow) {
      const [d, ...rest] = f.revealRow.split(":")
      setOpen({ day: Number(d), id: rest.join(":") })
    }
  }
  const openId = open.day === f.day ? open.id : (ids[0] ?? null)
  const flexible = f.split?.schedule === "flexible"
  const label = dayTitle(f.days, f.day, flexible)

  return (
    <Card as="section" aria-labelledby="targets-title" className="flex min-w-0 flex-col gap-4 p-5 xl:p-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-6">
        <h2 id="targets-title" className="m-0 flex-none type-card-title font-extrabold">
          Exercise targets
        </h2>
        <div className="min-w-0 flex-1">
          <DayTabs days={f.days} selected={f.day} onSelect={f.setDay} flexible={flexible} />
        </div>
      </div>

      {ids.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <p className="m-0 type-body text-ink-2">No exercises on {label} yet</p>
          {f.split?.kind === "custom" && (
            <Button variant="soft" size="sm" to={splitEditPath(f.split.id)}>
              Add them in {f.split.name}
            </Button>
          )}
        </div>
      ) : (
        <div role="group" aria-label={label}>
          <div
            className={`grid gap-x-5 border-b border-line-soft pb-2.5 text-xs font-bold text-ink-2 max-xl:hidden ${TARGET_COLUMNS}`}
            aria-hidden
          >
            <span>Exercise</span>
            <span>Sets</span>
            <span>Reps</span>
            <span>Start weight</span>
            <span>Rest</span>
          </div>
          {ids.map((id) => (
            <TargetRow
              key={id}
              id={id}
              path={`drafts.${draftKey(f.day, id)}`}
              exercise={byId.get(id)}
              target={f.target(id)}
              onChange={(change) => f.setTarget(id, change)}
              rest={f.rest}
              open={openId === id}
              onToggle={() => setOpen({ day: f.day, id: openId === id ? null : id })}
            />
          ))}
        </div>
      )}

      <p className="m-0 text-xs text-ink-2">Rest in orange is changed for that exercise; the rest use the default.</p>
    </Card>
  )
}
