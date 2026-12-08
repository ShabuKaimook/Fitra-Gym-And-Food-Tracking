import { ROUTE_PATHS } from "@/constants/routePaths"
import { useCreatePlan } from "@/hooks/queries/useGym"
import type { PlanRest, PlanTarget, Split } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, mondayOf, startOfToday, toDateKey } from "@/utils/date"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

/** An exercise's targets while editing: reps and weight are the text in their boxes. rest null = default. */
export type TargetDraft = { sets: number; repsMin: string; repsMax: string; weight: string; rest: number | null }

export type DurationUnit = "weeks" | "months"
// shortcut: a month counts as 4 weeks, so a plan is always whole weeks.
const WEEKS_PER = { weeks: 1, months: 4 }

const DRAFT: TargetDraft = { sets: 3, repsMin: "8", repsMax: "12", weight: "", rest: null }
const key = (day: number, exerciseId: string) => `${day}:${exerciseId}`

// State and saving for Create plan (1m): name, split, how long and from when, the default rest,
// then each exercise's starting targets. Targets are kept per weekday and exercise, so switching
// split and back keeps what was typed for the days they share.
export const usePlanForm = (splits: Split[]) => {
  const navigate = useNavigate()
  const createPlan = useCreatePlan()
  const [name, setName] = useState("")
  // The user's own split first (getSplits sorts them so).
  const [splitId, setSplitId] = useState(splits[0]?.id ?? "")
  const [count, setCount] = useState(8)
  const [unit, setUnit] = useState<DurationUnit>("weeks")
  // Next Monday, so the plan starts on a fresh week (today when it's Monday).
  const [startDate, setStartDate] = useState(() => {
    const today = startOfToday()
    const monday = mondayOf(today)
    return toDateKey(monday.getTime() === today.getTime() ? today : addDays(monday, 7))
  })
  const [rest, setRest] = useState<PlanRest>({
    seconds: 90,
    autoStart: true,
    alertAtEnd: true,
    notifyAtEnd: false,
  })
  const [drafts, setDrafts] = useState<Record<string, TargetDraft>>({})

  const split = splits.find((s) => s.id === splitId)
  const days = split?.days ?? []
  const firstDay = Math.max(0, days.findIndex(Boolean))
  const [selected, setSelected] = useState(firstDay)
  // A day the new split rests on falls back to its first training day.
  const day = days[selected] ? selected : firstDay

  const chooseSplit = (id: string) => {
    setSplitId(id)
    setSelected(Math.max(0, (splits.find((s) => s.id === id)?.days ?? []).findIndex(Boolean)))
  }

  const weeks = count * WEEKS_PER[unit]
  const start = fromDateKey(startDate)
  const end = addDays(start, weeks * 7 - 1)
  const sessions = days.filter(Boolean).length * weeks

  const target = (d: number, exerciseId: string) => drafts[key(d, exerciseId)] ?? DRAFT
  const setTarget = (exerciseId: string, change: Partial<TargetDraft>) =>
    setDrafts((all) => ({ ...all, [key(day, exerciseId)]: { ...target(day, exerciseId), ...change } }))

  // Boxes left odd on another day still save something sensible: whole numbers, max ≥ min.
  const toTarget = (d: number, exerciseId: string): PlanTarget => {
    const t = target(d, exerciseId)
    const min = Math.max(1, parseInt(t.repsMin) || 1)
    const weight = parseFloat(t.weight)
    return {
      exerciseId,
      sets: t.sets,
      repsMin: min,
      repsMax: Math.max(min, parseInt(t.repsMax) || min),
      startWeight: Number.isFinite(weight) && weight >= 0 ? weight : null,
      restSeconds: t.rest,
    }
  }

  const save = () =>
    createPlan.mutate(
      {
        name: name.trim(),
        splitId,
        weeks,
        startDate,
        rest,
        targets: days.map((d, i) => d && d.exerciseIds.map((id) => toTarget(i, id))),
      },
      {
        onSuccess: (plan) => {
          toast.success(`Saved ${plan.name}`)
          navigate(ROUTE_PATHS.GYM, { replace: true })
        },
        onError: () => toast.error("Plan not saved, try again"),
      },
    )

  return {
    name,
    setName,
    splitId,
    chooseSplit,
    split,
    days,
    day,
    setDay: setSelected,
    count,
    setCount,
    unit,
    setUnit,
    startDate,
    setStartDate,
    end,
    sessions,
    rest,
    setRest: (change: Partial<PlanRest>) => setRest((r) => ({ ...r, ...change })),
    target: (exerciseId: string) => target(day, exerciseId),
    setTarget,
    save,
    saving: createPlan.isPending,
  }
}
