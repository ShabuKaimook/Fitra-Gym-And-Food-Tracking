import { IS_DEV } from "@/constants/env"
import { Button } from "@/components/Button"
import { PageHeader } from "@/components/PageHeader"
import { SaveBar } from "@/components/SaveBar"
import { useFullScreen } from "@/hooks/useFullScreen"
import type { FormApi } from "@/hooks/useForm"
import { cn } from "cn"
import { useEffect, type ReactNode } from "react"
import { FormErrorsContext } from "./FormContext"
import { MobileSaveBar } from "./MobileSaveBar"

type Props = {
  /** From useForm. */
  form: FormApi<never>
  /** Ties the form to Save buttons outside it, and to Cmd/Ctrl+S. */
  id: string
  /** "page": header plus save bars. "sheet": just the form, for a dialog or sheet that has its own header and Save. */
  variant?: "page" | "sheet"
  /** "edit": Save stays off until something changes, and Delete shows when `onDelete` is given. */
  mode?: "create" | "edit"
  /** "single": one centred column. "wide": one column for pages of cards (max-w-6xl). "withSide": from lg, a sticky card (`side`) beside the fields. "card": from lg, one card holding the header, `side`, the fields and the save bar. */
  layout?: "single" | "wide" | "withSide" | "card"
  title?: string
  crumb?: string
  /** Where Back and Cancel go (page variant). */
  backTo?: string
  /** "Save plan" */
  submitLabel?: string
  /** Extra status next to the unsaved dot on md and up, e.g. "3 training days". */
  status?: ReactNode
  /** From lg, shown in the save bar in place of the save state. */
  note?: ReactNode
  /** A page's own header, in place of the title one. */
  header?: ReactNode
  /** Fields that describe the thing (name, unit): the left card with layout="withSide" or "card". */
  side?: ReactNode
  /** From lg: "start" = a framed card on the left; "end" = an unframed column on the right (after the fields on phones too), for a preview that styles itself. */
  sidePosition?: "start" | "end"
  onDelete?: () => void
  children: ReactNode
}

const LAYOUT = {
  single: "mx-auto flex w-full max-w-xl flex-col gap-4",
  wide: "mx-auto flex w-full max-w-6xl flex-col gap-6",
  withSide:
    "mx-auto flex w-full max-w-xl flex-col gap-4 lg:grid lg:max-w-4xl lg:grid-cols-[22rem_1fr] lg:items-start lg:gap-6",
  card: "mx-auto flex w-full max-w-xl flex-col gap-4 lg:grid lg:max-w-none lg:grid-cols-[16rem_1fr] lg:items-start lg:gap-6",
} as const

// The shell for every create / edit form. Validation is the form's zod schema (see useForm), so the
// browser's own checks are off (noValidate). On phones a page form gets a bar docked at the bottom
// like the nav; from md the SaveBar floats at the bottom of the page. A sheet gets neither.
export const Form = ({
  form,
  id,
  variant = "page",
  mode = "create",
  layout = "single",
  title = "",
  crumb,
  backTo = "",
  submitLabel = "Save",
  status,
  note,
  header,
  side,
  sidePosition = "start",
  onDelete,
  children,
}: Props) => {
  const page = variant === "page"
  const fullScreen = useFullScreen()
  // The mobile bar replaces the bottom nav; on a route that keeps the nav the two would stack.
  useEffect(() => {
    if (IS_DEV && page && !fullScreen) {
      console.warn(`Form "${id}": mark this route fullScreen so the mobile save bar can replace the bottom nav.`)
    }
  }, [page, fullScreen, id])

  const saving = form.isSubmitting
  const nothingToSave = mode === "edit" && !form.dirty

  const fields = (
    <>
      {children}
      {mode === "edit" && onDelete && (
        <Button variant="ghost" className="self-start text-danger hover:bg-danger/10" onClick={onDelete}>
          Delete
        </Button>
      )}
    </>
  )

  const card = layout === "card"
  const sideCard = (layout === "withSide" || card) && (
    <div
      className={cn(
        "flex flex-col gap-4",
        layout === "withSide" && "lg:sticky lg:top-20",
        // "start" is a card of its own fields; "end" holds a self-styled preview, so no frame around it.
        layout === "withSide" &&
          sidePosition === "start" &&
          "lg:rounded-4xl lg:border lg:border-line/80 lg:bg-surface lg:p-5",
      )}
    >
      {side}
    </div>
  )

  return (
    <FormErrorsContext.Provider value={form.errors}>
      {/* "contents" leaves the other layouts, and phones, as if this box weren't here. */}
      <div
        className={cn(
          "contents",
          card &&
            "lg:mx-auto lg:flex lg:w-full lg:max-w-4xl lg:flex-col lg:gap-5 lg:rounded-4xl lg:border lg:border-line/80 lg:bg-surface lg:p-6",
        )}
      >
        {page && (header ?? <PageHeader title={title} crumb={crumb} backTo={backTo} />)}
        <form
          id={id}
          noValidate
          onSubmit={form.handleSubmit}
          className={cn(
            LAYOUT[layout],
            // md: fill the screen under the top bar (3.5rem) and main's padding (3.5rem), so the SaveBar sits at the bottom.
            page && "pb-[calc(88px+env(safe-area-inset-bottom))] md:min-h-[calc(100dvh-7rem)] md:pb-0",
            page && layout === "withSide" && "lg:grid-rows-[1fr_auto]",
            page && card && "lg:min-h-0",
            layout === "withSide" && sidePosition === "end" && "lg:max-w-5xl lg:grid-cols-[1fr_22rem]",
          )}
        >
          {sidePosition === "start" && sideCard}
          <div className={cn("flex min-w-0 flex-col gap-4", card && "lg:border-l lg:border-line lg:pl-6")}>
            {fields}
            {form.firstError && (
              // Right above the bars, so a failed Save is seen without scrolling.
              <p
                role="alert"
                className="sticky bottom-[calc(80px+env(safe-area-inset-bottom))] m-0 rounded-xl bg-surface px-3 py-2 text-sm font-bold text-danger md:bottom-24"
              >
                {form.firstError}
              </p>
            )}
          </div>
          {sidePosition === "end" && sideCard}
          {page && (
            // After both columns, spanning them, pushed to the bottom of the screen even when the fields are short.
            <SaveBar
              formId={id}
              backTo={backTo}
              saving={saving}
              label={submitLabel}
              dirty={mode === "create" || form.dirty}
              status={status}
              note={note}
              className={cn(
                "md:mt-auto lg:col-span-2",
                card &&
                  "lg:bottom-0 lg:-mb-2.5 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:px-0 lg:pt-4 lg:shadow-none",
              )}
            />
          )}
        </form>
      </div>
      {page && (
        <MobileSaveBar formId={id} backTo={backTo} saving={saving} label={submitLabel} disabled={nothingToSave} />
      )}
    </FormErrorsContext.Provider>
  )
}
