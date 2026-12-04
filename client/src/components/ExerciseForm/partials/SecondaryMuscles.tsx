import { ToggleChipGroup } from "@/components/ToggleChip/ToggleChipGroup"
import type { SecondaryMuscle } from "@/services/WorkoutService/types/Workout"
import { useState } from "react"

type Props = { options: SecondaryMuscle[]; value: SecondaryMuscle[]; onToggle: (m: SecondaryMuscle) => void }

// How many chips show before "+ More" (picked ones always show).
const FIRST = 5

// Optional muscles it also works, as toggle chips.
export const SecondaryMuscles = ({ options, value, onToggle }: Props) => {
  const [all, setAll] = useState(false)
  const shown = all ? options : options.filter((m, i) => i < FIRST || value.includes(m))
  return (
    <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 p-0 text-sm font-bold text-ink-2">Secondary muscles, optional</legend>
      <ToggleChipGroup
        mode="multi"
        wrap
        label="Secondary muscles"
        options={shown.map((m) => ({ value: m, label: m }))}
        value={value}
        onChange={(_, { changed }) => onToggle(changed)}
        trailing={
          <button
            type="button"
            onClick={() => setAll((a) => !a)}
            className="min-h-9 rounded-full px-3 text-sm font-bold text-primary-ink hover:bg-primary-50"
          >
            {all ? "Fewer" : "+ More"}
          </button>
        }
      />
    </fieldset>
  )
}
