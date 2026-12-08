import { Button } from "@/components/Button"
import { PageHeader } from "@/components/PageHeader"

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
export const EditorHeader = ({ title, crumb, backTo, formId, saving }: Props) => {
  const save = (
    <Button type="submit" form={formId} loading={saving} className="min-h-10">
      {saving ? "Saving" : "Save"}
    </Button>
  )
  return <PageHeader title={title} crumb={crumb} backTo={backTo} mobileComponents={[save]} tabletComponents={[save]} />
}
