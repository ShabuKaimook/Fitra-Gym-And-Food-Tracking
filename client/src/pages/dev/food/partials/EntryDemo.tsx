import { Button } from "@/components/Button"
import { EntrySheet } from "@/pages/food/partials/EntrySheet"
import { useState } from "react"
import { Caption } from "../../design-system/partials/Section"
import { Block } from "./Block"
import { SAMPLE_ENTRIES } from "../demo"

export const EntryDemo = () => {
  const [open, setOpen] = useState(false)
  const [entry, setEntry] = useState(SAMPLE_ENTRIES[0])
  return (
    <>
      <Block name="EntrySheet" from="pages/food/partials/EntrySheet">
        <Button className="self-start" onClick={() => setOpen(true)}>
          Open {entry.name}
        </Button>
        <Caption>
          Saved: {entry.amount} g, {Math.round(entry.calories)} kcal
        </Caption>
      </Block>
      {open && (
        <EntrySheet
          entry={entry}
          mealLabel="Breakfast"
          saving={false}
          onSave={async (changes) => setEntry((e) => ({ ...e, ...changes }))}
          onRemove={() => setOpen(false)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
