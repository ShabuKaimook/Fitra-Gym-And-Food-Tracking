import { Button } from "@/components/Button"
import { ILLUSTRATIONS } from "@/constants/illustrations"
import { PhotoSheet } from "@/pages/food/partials/PhotoSheet"
import { useState } from "react"
import { Block } from "./Block"

export const PhotoDemo = () => {
  const [open, setOpen] = useState(false)
  const [image, setImage] = useState<string>()
  return (
    <>
      <Block name="PhotoSheet" from="pages/food/partials/PhotoSheet">
        <img src={image ?? ILLUSTRATIONS.FOOD_PLACEHOLDER} alt="" className="size-20 rounded-2xl object-cover" />
        <Button className="self-start" onClick={() => setOpen(true)}>
          Edit photo
        </Button>
      </Block>
      {open && <PhotoSheet hasPhoto={Boolean(image)} onChange={setImage} onClose={() => setOpen(false)} />}
    </>
  )
}
