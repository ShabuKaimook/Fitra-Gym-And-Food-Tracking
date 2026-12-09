import { useForm } from "@/hooks/useForm"
import { z } from "zod"

// A text input that must hold a number: the payload gets the number, the form keeps the string.
const num = (rule: z.ZodNumber) => z.string().trim().min(1, "Required").transform(Number).pipe(rule)

// The demo schema: trims the name, turns the reps into numbers, and checks min <= max across fields.
export const demoSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  per: num(z.number().min(0.1, "At least 0.1")),
  unit: z.string(),
  reps: z
    .object({
      min: num(z.number().int().min(1)),
      max: num(z.number().int().min(1)),
    })
    .refine((r) => r.min <= r.max, { path: ["min"], message: "Min can't be above max" }),
  autoStart: z.boolean(),
})

export const DEMO_INITIAL = { name: "", per: "100", unit: "g", reps: { min: "8", max: "12" }, autoStart: true }

export const useDemoForm = (onSubmit: (p: z.output<typeof demoSchema>) => void) =>
  useForm({ initial: DEMO_INITIAL, schema: demoSchema, onSubmit })
