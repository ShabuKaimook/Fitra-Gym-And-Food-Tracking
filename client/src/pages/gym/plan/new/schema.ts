import { z } from "zod"

export type DurationUnit = "weeks" | "months"
/** The most a plan can run, per unit. */
export const MAX_DURATION = { weeks: 52, months: 12 }

// What the browser used to check (required name, reps 1 to 999, weight a number) lives here, since the form is
// noValidate. Drafts are the text in each exercise's boxes, keyed "day:exerciseId".
const draft = z.object({
  sets: z.number(),
  repsMin: z.string().regex(/^[1-9]\d{0,2}$/, "Reps must be a number from 1 to 999"),
  repsMax: z.string().regex(/^[1-9]\d{0,2}$/, "Reps must be a number from 1 to 999"),
  // Blank = no start weight.
  weight: z.string().regex(/^(\d+(\.\d+)?)?$/, "Start weight must be a number"),
  // null = the plan's default rest.
  rest: z.number().nullable(),
})

export const planSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(60, "At most 60 characters"),
    splitId: z.string().min(1, "Pick a split"),
    count: z.number().int().min(1, "At least 1"),
    unit: z.enum(["weeks", "months"]),
    startDate: z.string().min(1, "Pick a start date"),
    rest: z.object({
      seconds: z.number().min(15).max(600),
      autoStart: z.boolean(),
      alertAtEnd: z.boolean(),
      notifyAtEnd: z.boolean(),
    }),
    drafts: z.record(z.string(), draft),
  })
  .refine((v) => v.count <= MAX_DURATION[v.unit], { path: ["count"], message: "That's too long for a plan" })

export type PlanFormValues = z.input<typeof planSchema>
export type TargetDraft = PlanFormValues["drafts"][string]
