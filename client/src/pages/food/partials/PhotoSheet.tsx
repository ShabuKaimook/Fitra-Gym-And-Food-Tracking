import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { PhotoInput } from "@/components/PhotoInput"
import { Camera, Images, Trash2 } from "lucide-react"
import { SHEET } from "./sheet"

type Props = {
  hasPhoto: boolean
  /** undefined = remove it. */
  onChange: (image: string | undefined) => void
  onClose: () => void
}

const row = "flex min-h-13 w-full items-center justify-start gap-3 rounded-2xl px-3 text-base font-bold"

// Where a food's photo comes from: the camera, the album, or none.
export const PhotoSheet = ({ hasPhoto, onChange, onClose }: Props) => (
  <Dialog title="Edit photo" onClose={onClose} className={SHEET} focusField={false}>
    {(close) => {
      const pick = (image: string | undefined) => {
        onChange(image)
        close()
      }
      return (
        <div className="flex flex-col gap-1">
          <PhotoInput label="Take a photo" camera onPick={pick} className={`relative hover:bg-surface-2 ${row}`}>
            <Camera size={20} aria-hidden />
            Take a photo
          </PhotoInput>
          <PhotoInput label="Select from album" onPick={pick} className={`relative hover:bg-surface-2 ${row}`}>
            <Images size={20} aria-hidden />
            Select from album
          </PhotoInput>
          <Button
            variant="plain"
            size="none"
            disabled={!hasPhoto}
            className={`text-danger hover:bg-danger/10 disabled:opacity-40 ${row}`}
            onClick={() => pick(undefined)}
          >
            <Trash2 size={20} aria-hidden />
            Remove photo
          </Button>
        </div>
      )
    }}
  </Dialog>
)
