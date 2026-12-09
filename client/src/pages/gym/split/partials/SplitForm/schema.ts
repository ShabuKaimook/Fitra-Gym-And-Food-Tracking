import { dayLabel } from "@/pages/gym/split/split"
import type { SplitDay, SplitSchedule } from "@/services/WorkoutService/types/Workout"
import { z } from "zod"

// What the browser used to check (required name, no blank name, max length) lives here, since the form is
// noValidate. A split needs a name and at least one training day. The payload names unnamed days by the
// label they show ("Day 2").
export const splitSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(60, "At most 60 characters"),
    schedule: z.custom<SplitSchedule>(),
    // Seven weekday slots (or the flexible days first); null = rest.
    days: z
      .array(z.custom<SplitDay>().nullable())
      .length(7)
      .refine((days) => days.some(Boolean), "Pick at least one training day"),
  })
  .transform((v) => ({
    ...v,
    days: v.days.map((d, i) => d && { ...d, name: dayLabel(v.days, i) }),
  }))

export type SplitFormValues = z.input<typeof splitSchema>
