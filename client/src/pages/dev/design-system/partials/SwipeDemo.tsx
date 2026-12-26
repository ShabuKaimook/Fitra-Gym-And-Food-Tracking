import { Card } from "@/components/Card"
import { SwipeRow, type SwipeAction } from "@/components/SwipeRow"
import { Heart, Trash2 } from "lucide-react"
import { useState } from "react"
import { Caption, Demo } from "./Section"

export const SwipeDemo = () => {
  const [last, setLast] = useState("nothing yet")
  const remove: SwipeAction = { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setLast("Delete") }
  const save: SwipeAction = { label: "Favourite", icon: Heart, onClick: () => setLast("Favourite") }
  const rows = [
    { text: "Slide left", slideLeft: remove },
    { text: "Slide right", slideRight: save },
    { text: "Slide either way", slideLeft: remove, slideRight: save },
  ]
  return (
    <Demo name="SwipeRow" from="@/components/SwipeRow">
      {rows.map(({ text, ...actions }) => (
        <Card key={text} className="overflow-hidden p-0">
          <SwipeRow {...actions} className="min-h-16 items-center px-3.5">
            <span className="text-sm font-bold">{text}</span>
          </SwipeRow>
        </Card>
      ))}
      <Caption>Tapped: {last}</Caption>
    </Demo>
  )
}
