import { ROUTE_PATHS } from "@/constants/routePaths"
import { useCreatePlan } from "@/hooks/queries/useGym"
import { useForm } from "@/hooks/useForm"
import type { PlanRest, PlanTarget, Split } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, mondayOf, startOfToday, toDateKey } from "@/utils/date"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { planSchema, type DurationUnit, type PlanFormValues, type TargetDraft } from "../schema"

export type { DurationUnit, TargetDraft }

// shortcut: a month counts as 4 weeks, so a plan is always whole weeks.
const WEEKS_PER = { weeks: 1, months: 4 }

const DRAFT: TargetDraft = { sets: 3, repsMin: "8", repsMax: "12", weight: "", rest: null }
export const draftKey = (day: number, exerciseId: string) => `${day}:${exerciseId}`

// "drafts.2:bench-press.weight" → "2:bench-press": the exercise row a draft error belongs to.
const errorRow = (errors: Record<string, string>) =>
  Object.keys(errors)
    .find((k) => k.startsWith("drafts."))
    ?.match(/^drafts\.(.+)\.[A-Za-z]+$/)?.[1]

// State and saving for Create plan (1m); values and validation come from useForm + planSchema: name, split,
// how long and from when, the default rest, then each exercise's starting targets. Targets are kept per weekday
// and exercise, so switching split and back keeps what was typed for the days they share.
export const usePlanForm = (splits: Split[]) => {
  const navigate = useNavigate()
  const createPlan = useCreatePlan()
  // The user's own split first (getSplits sorts them so).
  const firstSplit = splits[0]
  const initial: PlanFormValues = {
    name: "",
    splitId: firstSplit?.id ?? "",
    count: 8,
    unit: "weeks",
    // Next Monday, so the plan starts on a fresh week (today when it's Monday).
    startDate: (() => {
      const today = startOfToday()
      const monday = mondayOf(today)
      return toDateKey(monday.getTime() === today.getTime() ? today : addDays(monday, 7))
    })(),
    rest: { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false },
    drafts: {},
  }
  const [selected, setSelected] = useState(() => Math.max(0, (firstSplit?.days ?? []).findIndex(Boolean)))

  const days = (id: string) => splits.find((s) => s.id === id)?.days ?? []
  const firstDay = (id: string) => Math.max(0, days(id).findIndex(Boolean))

  // Boxes left odd on another day still save something sensible: whole numbers, max ≥ min.
  const toTarget = (t: TargetDraft | undefined, exerciseId: string): PlanTarget => {
    const d = t ?? DRAFT
    const min = Math.max(1, parseInt(d.repsMin) || 1)
    const weight = parseFloat(d.weight)
    return {
      exerciseId,
      sets: d.sets,
      repsMin: min,
      repsMax: Math.max(min, parseInt(d.repsMax) || min),
      startWeight: Number.isFinite(weight) && weight >= 0 ? weight : null,
      restSeconds: d.rest,
    }
  }

  // Awaited, so Save shows "Saving" until the request is done.
  const form = useForm({
    initial,
    schema: planSchema,
    onSubmit: async (p) => {
      const weeks = p.count * WEEKS_PER[p.unit]
      try {
        const plan = await createPlan.mutateAsync({
          name: p.name,
          splitId: p.splitId,
          weeks,
          startDate: p.startDate,
          rest: p.rest,
          targets: days(p.splitId).map(
            (d, i) => d && d.exerciseIds.map((id) => toTarget(p.drafts[draftKey(i, id)], id)),
          ),
        })
        toast.success(`Saved ${plan.name}`)
        navigate(ROUTE_PATHS.GYM, { replace: true })
      } catch {
        toast.error("Plan not saved, try again")
      }
    },
  })
  const v = form.values

  const split = splits.find((s) => s.id === v.splitId)
  const splitDays = split?.days ?? []
  // A day the new split rests on falls back to its first training day.
  const day = splitDays[selected] ? selected : firstDay(v.splitId)

  // A failed Save on a draft box (e.g. empty reps): jump to that day and open that row, so it's seen.
  // Adjusting state while rendering, the way React documents it for a value that changed.
  const badRow = errorRow(form.errors)
  const [seenRow, setSeenRow] = useState<string>()
  if (badRow !== seenRow) {
    setSeenRow(badRow)
    if (badRow) setSelected(Number(badRow.split(":")[0]))
  }

  const weeks = v.count * WEEKS_PER[v.unit]
  const end = addDays(fromDateKey(v.startDate), weeks * 7 - 1)
  const sessions = splitDays.filter(Boolean).length * weeks

  const target = (exerciseId: string) => v.drafts[draftKey(day, exerciseId)] ?? DRAFT

  return {
    form,
    name: v.name,
    setName: (n: string) => form.setValue("name", n),
    splitId: v.splitId,
    chooseSplit: (id: string) => {
      form.setValue("splitId", id)
      setSelected(firstDay(id))
    },
    split,
    days: splitDays,
    day,
    setDay: setSelected,
    count: v.count,
    setCount: (n: number) => form.setValue("count", n),
    unit: v.unit,
    setUnit: (u: DurationUnit) => form.setValue("unit", u),
    startDate: v.startDate,
    setStartDate: (d: string) => form.setValue("startDate", d),
    end,
    sessions,
    rest: v.rest,
    setRest: (change: Partial<PlanRest>) => form.setValues((x) => ({ ...x, rest: { ...x.rest, ...change } })),
    target,
    setTarget: (exerciseId: string, change: Partial<TargetDraft>) =>
      form.setValues((x) => {
        const key = draftKey(day, exerciseId)
        return { ...x, drafts: { ...x.drafts, [key]: { ...(x.drafts[key] ?? DRAFT), ...change } } }
      }),
    /** The row ("day:exerciseId") a failed Save wants open. */
    revealRow: badRow,
  }
}
