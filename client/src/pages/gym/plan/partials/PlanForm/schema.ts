import { z } from "zod"

export type DurationUnit = "weeks" | "months"
/** The most a plan can run, per unit. */
export const MAX_DURATION = { weeks: 52, months: 12 }
/** The most days a plan's week can have. */
export const MAX_DAYS = 7
// shortcut: a month counts as 4 weeks, so a plan is always whole weeks.
export const WEEKS_PER = { weeks: 1, months: 4 }

// One exercise as the form holds it: rest null = the plan's default. startWeight has no field: editing a plan that has
// one keeps it.
const exercise = z.object({
  exerciseId: z.string(),
  sets: z.number(),
  repsMin: z.number(),
  repsMax: z.number(),
  startWeight: z.number().nullable(),
  rest: z.number().nullable(),
})

const day = z.object({ name: z.string().trim().max(40, "At most 40 characters"), exercises: z.array(exercise) })

/** minWeeks: a plan that's running can't be made shorter than the week it's in. */
export const planSchema = (minWeeks = 1) =>
  z
    .object({
      name: z.string().trim().min(1, "Name is required").max(60, "At most 60 characters"),
      count: z.number().int().min(1, "At least 1"),
      unit: z.enum(["weeks", "months"]),
      startDate: z.string().min(1, "Pick a start date"),
      rest: z.object({
        seconds: z.number().min(15).max(600),
        autoStart: z.boolean(),
        alertAtEnd: z.boolean(),
        notifyAtEnd: z.boolean(),
      }),
      days: z.array(day).min(1).max(MAX_DAYS),
    })
    .refine((v) => v.count <= MAX_DURATION[v.unit], { path: ["count"], message: "That's too long for a plan" })
    .refine((v) => v.count * WEEKS_PER[v.unit] >= minWeeks, {
      path: ["count"],
      message: `This plan is already in week ${minWeeks}`,
    })
    .superRefine((v, ctx) =>
      v.days.forEach((d, i) => {
        if (d.exercises.length === 0)
          ctx.addIssue({ code: "custom", path: ["days", i, "exercises"], message: `Day ${i + 1} has no exercises` })
      }),
    )

export type PlanFormValues = z.input<ReturnType<typeof planSchema>>
export type DayDraft = PlanFormValues["days"][number]
export type ExerciseDraft = DayDraft["exercises"][number]
