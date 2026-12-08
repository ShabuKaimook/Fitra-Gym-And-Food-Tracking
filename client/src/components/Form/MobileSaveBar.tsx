import { Button } from "@/components/Button"

type Props = {
  /** The form Save submits (the bar sits outside it). */
  formId: string
  backTo: string
  saving: boolean
  label: string
  /** Nothing to save (an edit with no changes). */
  disabled?: boolean
}

// Phones only: docked at the bottom like the bottom nav (same height, border and safe-area padding).
// Page forms are full screen, which hides the nav, so this takes its place. md and up use SaveBar.
export const MobileSaveBar = ({ formId, backTo, saving, label, disabled }: Props) => (
  <div className="fixed inset-x-0 bottom-0 z-10 grid h-[calc(72px+env(safe-area-inset-bottom))] grid-cols-[1fr_2fr] items-center gap-2 border-t border-line bg-surface px-3 pb-[env(safe-area-inset-bottom)] md:hidden">
    <Button variant="outline" to={backTo}>
      Cancel
    </Button>
    <Button type="submit" form={formId} loading={saving} disabled={disabled}>
      {saving ? "Saving" : label}
    </Button>
  </div>
)
