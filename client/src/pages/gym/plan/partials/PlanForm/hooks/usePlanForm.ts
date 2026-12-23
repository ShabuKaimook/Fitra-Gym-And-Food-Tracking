import { planPath } from "@/constants/routePaths"
import { useCreateExercise, useCreatePlan, useUpdatePlan } from "@/hooks/queries/useGym"
import { useForm, validate } from "@/hooks/useForm"
import { planSessions } from "@/pages/gym/plan/plan"
import { planScheduleAfter } from "@/services/WorkoutService/plans"
import type { Exercise, NewPlan, PlanDay, PlanRest, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import { addDays, fromDateKey, mondayOf, startOfToday, toDateKey } from "@/utils/date"
import { useState, type FormEvent } from "react"
import { flushSync } from "react-dom"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { badDay, copyDayTo, newExercise, toDrafts, toPlanDays } from "../drafts"
import {
  MAX_DAYS,
  planSchema,
  WEEKS_PER,
  type DayDraft,
  type DurationUnit,
  type ExerciseDraft,
  type PlanFormValues,
} from "../schema"

/** What a plan starts from: a ready-made one, an old plan, a shared one, or nothing. */
export type PlanSource = {
  key: string
  title: string
  subtitle: string
  days: PlanDay[]
  /** Set when it's a whole plan, so its name, length and rest come along. */
  plan?: { name: string; weeks: number; rest: PlanRest }
  /** Exercises of its own that may not be in the library (a shared plan's): added to it on Save. */
  exercises?: Exercise[]
}

// Next Monday, so the plan starts on a fresh week (today when it's Monday).
const nextMonday = () => {
  const today = startOfToday()
  const monday = mondayOf(today)
  return toDateKey(monday.getTime() === today.getTime() ? today : addDays(monday, 7))
}

const REST: PlanRest = { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false }

// State and saving for New plan and Edit plan; values and validation come from useForm + planSchema: name, how long
// and from when, the default rest, then the days with their exercises. `plan`: edit this one; without it, a new plan
// starting from `source`.
export const usePlanForm = (source: PlanSource, library: Exercise[], plan?: TrainingPlan) => {
  const navigate = useNavigate()
  const createPlan = useCreatePlan()
  const updatePlan = useUpdatePlan()
  const createExercise = useCreateExercise()
  const [loaded, setLoaded] = useState(source)
  // The day being edited, 0-based.
  const [selected, setSelected] = useState(0)

  const minWeeks = plan?.status === "active" ? plan.currentWeek : 1
  const [schema] = useState(() => planSchema(minWeeks))
  const initial: PlanFormValues = {
    name: source.plan?.name ?? "",
    count: source.plan?.weeks ?? 8,
    unit: "weeks",
    startDate: plan?.startDate ?? nextMonday(),
    rest: source.plan?.rest ?? REST,
    days: toDrafts(source.days),
  }

  // A shared plan can use exercises this library doesn't have: they're added to it, and take their new ids.
  const withOwnExercises = async (days: PlanDay[]) => {
    const used = new Set(days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))
    const missing = (loaded.exercises ?? []).filter((e) => used.has(e.id) && !library.some((l) => l.id === e.id))
    const ids = new Map<string, string>()
    for (const e of missing) {
      const { name, muscle, secondary, equipment, record, weightUnit, howTo } = e
      const created = await createExercise.mutateAsync({
        name,
        muscle,
        secondary,
        equipment,
        record,
        weightUnit,
        howTo,
      })
      ids.set(e.id, created.id)
    }
    return days.map((d) => ({
      ...d,
      exercises: d.exercises.map((e) => ({ ...e, exerciseId: ids.get(e.exerciseId) ?? e.exerciseId })),
    }))
  }

  // Awaited, so Save shows "Saving" until the request is done.
  const form = useForm({
    initial,
    schema,
    onSubmit: async (p) => {
      try {
        const values: NewPlan = {
          name: p.name,
          weeks: p.count * WEEKS_PER[p.unit],
          startDate: p.startDate,
          rest: p.rest,
          days: await withOwnExercises(toPlanDays(p.days)),
        }
        const saved = plan
          ? await updatePlan.mutateAsync({ id: plan.id, ...values })
          : await createPlan.mutateAsync(values)
        toast.success(`Saved ${saved.name}`)
        // All plans with this one open: a plan waiting may be on a later page of its list.
        navigate(planPath(saved.id), { replace: true })
      } catch {
        toast.error("Plan not saved, try again")
      }
    },
  })
  const v = form.values

  // A Save that fails on a day: show that day first, so useForm can focus the field.
  const handleSubmit = (e?: FormEvent<HTMLFormElement>) => {
    const bad = badDay(validate(schema, form.values).errors)
    if (bad !== undefined) flushSync(() => setSelected(bad))
    return form.handleSubmit(e)
  }

  const setDays = (change: (days: DayDraft[]) => DayDraft[]) => form.setValues((x) => ({ ...x, days: change(x.days) }))
  const setDay = (change: (day: DayDraft) => DayDraft) =>
    setDays((days) => days.map((d, i) => (i === selected ? change(d) : d)))

  const weeks = v.count * WEEKS_PER[v.unit]
  const workouts = plan
    ? planSessions({ ...plan, weeks, schedule: planScheduleAfter(plan, toPlanDays(v.days)) }).total
    : weeks * v.days.length

  return {
    form: { ...form, handleSubmit } as typeof form,
    plan,
    minWeeks,
    name: v.name,
    setName: (n: string) => form.setValue("name", n),
    count: v.count,
    setCount: (n: number) => form.setValue("count", n),
    unit: v.unit,
    setUnit: (u: DurationUnit) => form.setValue("unit", u),
    startDate: v.startDate,
    setStartDate: (d: string) => form.setValue("startDate", d),
    end: addDays(fromDateKey(v.startDate), weeks * 7 - 1),
    workouts,
    rest: v.rest,
    setRest: (change: Partial<PlanRest>) => form.setValues((x) => ({ ...x, rest: { ...x.rest, ...change } })),

    source: loaded,
    /** Exercises in the days that starting from something else would lose: added or changed since it was loaded. */
    unsavedExercises:
      JSON.stringify(v.days) === JSON.stringify(toDrafts(loaded.days))
        ? 0
        : v.days.reduce((n, d) => n + d.exercises.length, 0),
    startFrom: (next: PlanSource) => {
      form.setValues((x) => {
        // A name typed by hand stays; one that came with the last plan goes with it.
        const name = x.name === loaded.plan?.name ? "" : x.name
        return {
          ...x,
          name: name || (next.plan?.name ?? ""),
          ...(next.plan && { count: next.plan.weeks, unit: "weeks" as const, rest: next.plan.rest }),
          days: toDrafts(next.days),
        }
      })
      setLoaded(next)
      setSelected(0)
    },

    days: v.days,
    selected,
    setSelected,
    day: v.days[selected],
    addDay: () => {
      if (v.days.length >= MAX_DAYS) return
      setDays((days) => [...days, { name: "", exercises: [] }])
      setSelected(v.days.length)
    },
    removeDay: () => {
      setDays((days) => days.filter((_, i) => i !== selected))
      setSelected(Math.min(selected, v.days.length - 2))
    },
    renameDay: (name: string) => setDay((d) => ({ ...d, name })),
    copyDay: (to: number[]) => setDays((days) => copyDayTo(days, selected, to)),
    addExercises: (ids: string[]) =>
      setDay((d) => {
        const added = ids.filter((id) => !d.exercises.some((e) => e.exerciseId === id))
        return { ...d, exercises: [...d.exercises, ...added.map(newExercise)] }
      }),
    removeExercise: (i: number) => setDay((d) => ({ ...d, exercises: d.exercises.filter((_, j) => j !== i) })),
    setExercise: (i: number, change: Partial<ExerciseDraft>) =>
      setDay((d) => ({ ...d, exercises: d.exercises.map((e, j) => (j === i ? { ...e, ...change } : e)) })),
  }
}

export type PlanFormState = ReturnType<typeof usePlanForm>
