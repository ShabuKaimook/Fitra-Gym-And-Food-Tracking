import { IconButton } from "@/components/IconButton"
import { Button } from "@/components/Button"
import { TopBarTitle } from "@/components/TopBarTitle"
import { ChevronLeft } from "lucide-react"

type Props = {
  title: string
  /** Shown before the title in the desktop top bar, e.g. "Gym /". */
  crumb: string
  /** Where Back goes. */
  backTo: string
  /** The form the Save button submits (it sits outside it). */
  formId: string
  saving: boolean
}

// Header of a full-screen editor (split builder, new exercise). Phones: back, title, Save.
// Desktop: just the title, in the top bar; Cancel and Save live in the page's SaveBar at the bottom.
export const EditorHeader = ({ title, crumb, backTo, formId, saving }: Props) => (
  <>
    <TopBarTitle>
      <span className="text-sm text-ink-2">{crumb}</span>
      <h1 className="m-0 text-xl font-extrabold tracking-tight">{title}</h1>
    </TopBarTitle>

    <header className="page-header flex items-center gap-2 lg:hidden">
      <IconButton label="Back" size="xl" to={backTo} className="-ml-2.5">
        <ChevronLeft size={22} aria-hidden />
      </IconButton>
      <h1 className="m-0 min-w-0 flex-1 truncate text-xl font-extrabold tracking-tight">{title}</h1>
      <Button type="submit" form={formId} loading={saving} className="min-h-10">
        {saving ? "Saving" : "Save"}
      </Button>
    </header>
  </>
)
