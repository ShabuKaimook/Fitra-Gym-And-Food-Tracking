import { z } from "zod"

/** A text input that must hold a number: the payload gets the number, the form keeps the string. */
export const num = (rule: z.ZodNumber) => z.string().trim().min(1, "Required").transform(Number).pipe(rule)

/** Like `num`, but blank is allowed and comes out as null ("no data", never 0). */
export const optionalNum = (rule: z.ZodNumber) =>
  z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(rule.nullable())
