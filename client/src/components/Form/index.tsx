export { Form } from "./Form"
export { FormRow, FormCell, FormGroup, FormDivider } from "./FormRow"
export { FormList, FormItem } from "./FormList"

import type { ReactNode } from "react"

// Inputs and selects (design-system §5 Input). user-invalid: only shows the error after the user
// touched the field or tried to submit, so an empty form doesn't start out red.
// inputBase has no font size: add your own, 16px or more, or iOS zooms in on focus.
export const inputBase =
  "min-h-11 w-full min-w-0 rounded-2xl border border-line bg-surface-2 px-3 text-ink tabular-nums placeholder:text-ink-3 focus-fade user-invalid:border-2 user-invalid:border-danger"
export const input = `${inputBase} text-base`

type FieldProps = {
  label: ReactNode
  unit?: string
  hint?: string
  /** One row: label, small input, unit (the nutrient rows in a card). */
  inline?: boolean
  children: ReactNode
}

// Label above its control (or beside it when inline). Wrapping in <label> ties them together without ids.
export const Field = ({ label, unit, hint, inline, children }: FieldProps) =>
  inline ? (
    <label className="grid grid-cols-[1fr_6rem_2.25rem] items-center gap-2 border-b border-line-soft py-1.5 last:border-b-0">
      <span className="flex min-w-0 items-center gap-1.5 text-sm font-bold">{label}</span>
      {children}
      <span className="text-xs text-ink-2">{unit}</span>
    </label>
  ) : (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-bold text-ink-2">{label}</span>
      <span className="flex items-center gap-2">
        {children}
        {unit && <span className="w-9 flex-none text-xs text-ink-2">{unit}</span>}
      </span>
      {hint && <span className="text-xs text-ink-2">{hint}</span>}
    </label>
  )
