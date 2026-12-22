import { Button } from "@/components/Button"
import { Plus } from "lucide-react"

type Props = { variant: "outline" | "ghost"; className?: string; onClick: () => void }

export const AddExerciseButton = (props: Props) => (
  <Button {...props}>
    <Plus size={16} aria-hidden />
    Add exercise
  </Button>
)
