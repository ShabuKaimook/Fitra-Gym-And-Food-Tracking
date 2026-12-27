import { Button } from "@/components/Button"
import { Pause, Play } from "lucide-react"

type Props = { paused: boolean; onClick: () => void; className?: string }

// Icon only: ⏸ while running, ▷ while paused.
export const PauseButton = ({ paused, onClick, className }: Props) => (
  <Button
    variant="outline"
    size="sm"
    aria-label={paused ? "Resume workout" : "Pause workout"}
    onClick={onClick}
    className={`w-9 px-0 ${className ?? ""}`}
  >
    {paused ? <Play size={14} aria-hidden /> : <Pause size={14} fill="currentColor" aria-hidden />}
  </Button>
)
