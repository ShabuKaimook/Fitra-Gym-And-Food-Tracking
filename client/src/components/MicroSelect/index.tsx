import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { MICROS } from "@/constants/nutrients"
import type { MicroKey } from "@/services/FoodService/types/Food"
import { Plus } from "lucide-react"
import { useRef, useState } from "react"

type Props = {
  /** Already added, so left out of the list. */
  added: MicroKey[]
  onAdd: (key: MicroKey) => void
  /** The id of the input a pick adds, which then gets the focus instead of the button. */
  inputId: (key: MicroKey) => string
}

// "Add micronutrient": a dropdown of the ones not added yet. Gone once they all are.
export const MicroSelect = ({ added, onAdd, inputId }: Props) => {
  // In a modal <dialog> the list has to render inside it (see SelectContent).
  const [dialog, setDialog] = useState<HTMLElement | null>(null)
  // Set on pick, read when the dropdown closes.
  const justAdded = useRef<MicroKey | null>(null)
  const remaining = MICROS.filter(({ key }) => !added.includes(key))
  if (remaining.length === 0) return null

  return (
    // value="" keeps it a button: it never shows a choice, each pick just adds one.
    <Select
      value=""
      onValueChange={(v) => {
        justAdded.current = v as MicroKey
        onAdd(v as MicroKey)
      }}
    >
      <SelectTrigger
        ref={(el) => setDialog(el?.closest("dialog") ?? null)}
        aria-label="Add micronutrient"
        className="my-1 min-h-11 w-full justify-center gap-1.5 border-0 bg-transparent text-sm font-bold text-primary-ink hover:bg-primary-50 [&>svg:last-child]:hidden"
      >
        <Plus size={16} aria-hidden />
        Add micronutrient
      </SelectTrigger>
      <SelectContent
        position="popper"
        sideOffset={4}
        className="max-h-80"
        container={dialog}
        onCloseAutoFocus={(e) => {
          if (!justAdded.current) return
          e.preventDefault()
          document.getElementById(inputId(justAdded.current))?.focus()
          justAdded.current = null
        }}
      >
        {remaining.map(({ key, label, unit, icon: Icon }) => (
          <SelectItem key={key} value={key}>
            <Icon size={16} className="text-ink-3" aria-hidden />
            {label}
            <span className="font-medium text-ink-3">{unit}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
