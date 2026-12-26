import { Button } from "@/components/Button"
import { SquarePen } from "lucide-react"

export const PanelHeader = ({ title, onEdit }: { title: string; onEdit: () => void }) => (
  <div className="flex items-center justify-between gap-2">
    <h2 className="m-0 text-sm font-extrabold">{title}</h2>
    <Button variant="ghost" size="sm" className="-my-1.5 -mr-2 px-2 text-xs" onClick={onEdit}>
      <SquarePen size={14} aria-hidden />
      Edit goals
    </Button>
  </div>
)
