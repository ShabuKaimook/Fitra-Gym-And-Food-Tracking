import { FormDialog, type DialogField } from "@/components/FormDialog"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { useState, type ComponentProps } from "react"
import { toast } from "react-toastify"

type Edit = {
  title: string
  rows: DialogField[][]
  initial?: Record<string, string>
  saving: boolean
  /** Resolves once saved; the dialog then closes with a toast. */
  save: (values: Record<string, number>) => Promise<unknown>
}

type Props = Omit<ComponentProps<typeof InfoItem>, "onEdit" | "children"> & {
  /** Leave out for a tile that can't be edited yet. */
  edit?: Edit
}

// One of Home's InfoItems with its edit dialog.
export const MetricTile = ({ edit, ...tile }: Props) => {
  const [open, setOpen] = useState(false)

  const save = (values: Record<string, number>) =>
    edit!.save(values).then(
      () => {
        toast.success(`${tile.label} updated`)
        setOpen(false)
      },
      () => toast.error(`${tile.label} not saved, try again`),
    )

  return (
    <InfoItem {...tile} onEdit={edit && (() => setOpen(true))}>
      {open && edit && (
        <FormDialog
          title={edit.title}
          rows={edit.rows}
          initial={edit.initial}
          saving={edit.saving}
          onSave={save}
          onClose={() => setOpen(false)}
        />
      )}
    </InfoItem>
  )
}
