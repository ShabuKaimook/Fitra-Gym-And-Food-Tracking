import { useCallback, useRef, useState, type FormEvent, type SetStateAction } from "react"
import type { z } from "zod"

export type FormErrors = Record<string, string>

// ── Pure helpers (no React, unit tested in useForm.test.ts) ──────────────────────────────────

/** Reads "a.b.0.c" from nested objects and arrays. */
export const getIn = (obj: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((acc, key) => (acc == null ? undefined : (acc as Record<string, unknown>)[key]), obj)

/** A copy of `obj` with "a.b.0.c" set to `value`. Arrays stay arrays; nothing is mutated. */
export const setIn = <T>(obj: T, path: string, value: unknown): T => {
  const [key, ...rest] = path.split(".")
  const copy: unknown = Array.isArray(obj) ? [...obj] : { ...(obj as object) }
  const record = copy as Record<string, unknown>
  record[key] = rest.length
    ? setIn(record[key] ?? (Number.isInteger(Number(rest[0])) ? [] : {}), rest.join("."), value)
    : value
  return copy as T
}

/** Same data? Compares JSON, so key order matters and functions and undefined are ignored. */
export const isDirty = (values: unknown, initial: unknown) => JSON.stringify(values) !== JSON.stringify(initial)

/** Runs the schema. `data` is the parsed output (trimmed, converted) or `errors` has one message per field path. */
export const validate = <S extends z.ZodType>(
  schema: S,
  values: unknown,
): { data: z.output<S>; errors?: undefined } | { data?: undefined; errors: FormErrors } => {
  const result = schema.safeParse(values)
  if (result.success) return { data: result.data }
  const errors: FormErrors = {}
  for (const issue of result.error.issues) {
    // Keep the first message per field; a root-level issue (path []) goes under "".
    const path = issue.path.join(".")
    if (!(path in errors)) errors[path] = issue.message
  }
  return { errors }
}

// ── Hook ────────────────────────────────────────────────────────────────────────────────────

type Options<S extends z.ZodType> = {
  /** Where the form starts. Changing it later does nothing: remount with key={id} to reload. */
  initial: z.input<S>
  /** Checked on Save. Its transforms (trim, string to number) make the payload `onSubmit` receives. */
  schema: S
  /** Called with the parsed payload only after the schema passes. Throwing keeps the form open. */
  onSubmit: (payload: z.output<S>) => void | Promise<void>
}

export type FormApi<S extends z.ZodType = z.ZodType> = {
  values: z.input<S>
  /** One field; "days.2.name" reaches into nested values. */
  setValue: (path: string, value: unknown) => void
  /** Nested edits: `setValues(v => ({ ...v, days: next }))`. */
  setValues: (next: SetStateAction<z.input<S>>) => void
  /** One message per field path, empty until a Save fails (or `validateNow`). */
  errors: FormErrors
  /** First error in field order, for a summary banner. */
  firstError?: string
  /** Values differ from `initial`. */
  dirty: boolean
  isSubmitting: boolean
  /** Put on <form onSubmit>. Validates, focuses the first bad field, then calls onSubmit. */
  handleSubmit: (e?: FormEvent<HTMLFormElement>) => Promise<void>
  /** Back to `initial`, errors cleared. */
  reset: () => void
}

// One form's state. Values are controlled and may be nested (days[], a drafts map). Save runs
// the schema first; after a first failed Save the errors follow your edits, so one clears as soon as
// it's fixed. The caller owns what happens next (mutation, toast, navigate) in onSubmit.
export const useForm = <S extends z.ZodType>({ initial, schema, onSubmit }: Options<S>): FormApi<S> => {
  const [initialValues] = useState(initial)
  const [values, setValuesState] = useState<z.input<S>>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setSubmitting] = useState(false)
  // Errors only start following edits once Save has failed, so a fresh form isn't red.
  const attempted = useRef(false)
  const submitting = useRef(false)

  // The latest values, so two edits in one event (setValue twice) both land.
  const latest = useRef(values)

  const setValues = useCallback(
    (next: SetStateAction<z.input<S>>) => {
      const value = typeof next === "function" ? (next as (p: z.input<S>) => z.input<S>)(latest.current) : next
      latest.current = value
      setValuesState(value)
      if (attempted.current) setErrors(validate(schema, value).errors ?? {})
    },
    [schema],
  )

  const setValue = useCallback(
    (path: string, value: unknown) => setValues((prev) => setIn(prev, path, value)),
    [setValues],
  )

  const reset = useCallback(() => {
    attempted.current = false
    setErrors({})
    latest.current = initialValues
    setValuesState(initialValues)
  }, [initialValues])

  const handleSubmit = useCallback(
    async (e?: FormEvent<HTMLFormElement>) => {
      e?.preventDefault()
      // A sheet's form can sit inside a page's form: only the one that was submitted should run.
      e?.stopPropagation()
      if (submitting.current) return
      attempted.current = true
      const result = validate(schema, latest.current)
      if (result.errors) {
        setErrors(result.errors)
        focusField(e?.currentTarget, Object.keys(result.errors)[0])
        return
      }
      setErrors({})
      submitting.current = true
      setSubmitting(true)
      try {
        await onSubmit(result.data)
      } finally {
        submitting.current = false
        setSubmitting(false)
      }
    },
    [schema, onSubmit],
  )

  return {
    values,
    setValue,
    setValues,
    errors,
    firstError: Object.values(errors)[0],
    dirty: isDirty(values, initialValues),
    isSubmitting,
    handleSubmit,
    reset,
  }
}

// Fields mark themselves with name="path" (or data-field="path"); the first bad one gets focus.
const focusField = (form: HTMLFormElement | undefined | null, path: string | undefined) => {
  if (!form || !path) return
  const sel = CSS.escape(path)
  form.querySelector<HTMLElement>(`[name="${sel}"], [data-field="${sel}"]`)?.focus()
}
