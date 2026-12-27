import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { EXERCISE_STATUS } from "@/constants/exercise"
import { useNow } from "@/pages/gym/session/hooks/useNow"
import { activeMs, exerciseStatus, type SessionState } from "@/pages/gym/session/utils/sessionHelper"
import { Play } from "lucide-react"

// The unfinished workout, on Gym and Home: how far it is, and back into it.
export const ResumeCard = ({ session, className }: { session: SessionState; className?: string }) => {
  const resume = useStartWorkout()
  const now = useNow()
  const done = session.exercises.filter((ex) => exerciseStatus(ex) !== EXERCISE_STATUS.todo).length
  const minutes = Math.round(activeMs(session, now) / 60000)
  return (
    <Card className={`flex min-w-0 items-center gap-3 border-2 border-primary ${className ?? ""}`}>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-ink-2 tabular-nums">
          {session.pausedAt ? "Paused" : "In progress"}, {minutes} min
        </div>
        <h3 className="m-0 truncate text-xl font-extrabold tracking-tight">{session.name}</h3>
        <div className="text-xs text-ink-2">
          {done} of {session.exercises.length} exercises done
        </div>
      </div>
      <Button className="flex-none" onClick={() => resume()}>
        <Play size={14} aria-hidden />
        Resume
      </Button>
    </Card>
  )
}
