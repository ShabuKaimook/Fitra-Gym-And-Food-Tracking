import { countOf, daysAWeek, daysLine } from "@/pages/gym/plan/plan"
import { latestDays } from "@/services/WorkoutService/plans"
import type { RecommendedPlan, TrainingPlan } from "@/services/WorkoutService/types/Workout"
import type { PlanSource } from "./hooks/usePlanForm"

export const EMPTY: PlanSource = {
  key: "empty",
  title: "Empty",
  subtitle: "Build it yourself",
  days: [{ name: "", exercises: [] }],
}

export const fromRecommended = ({ id, name, days }: RecommendedPlan): PlanSource => ({
  key: `recommended:${id}`,
  title: name,
  subtitle: daysAWeek(days.length),
  days,
})

/** One of the user's own plans, to edit. */
export const fromPlan = (plan: TrainingPlan): PlanSource => ({
  key: `plan:${plan.id}`,
  title: plan.name,
  subtitle: `${daysLine(latestDays(plan))}, ${countOf(plan.weeks, "week")}`,
  days: latestDays(plan),
  plan: { name: plan.name, weeks: plan.weeks, rest: plan.rest },
})

/** One of the user's own plans, as the start of a new one. Its start weights stay behind: the form can't show them. */
export const copyOf = (plan: TrainingPlan): PlanSource => {
  const source = fromPlan(plan)
  const days = source.days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, startWeight: null })) }))
  return { ...source, days }
}
