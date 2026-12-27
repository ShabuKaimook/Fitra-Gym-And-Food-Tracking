import { Skeleton } from "@/components/Skeleton"
import { useSetNote } from "@/hooks/queries/useNote"
import type { DailyNote } from "@/services/HealthService/types/Health"
import type { useDayWorkout } from "@/hooks/queries/useDayWorkout"
import type { Loadable } from "@/types/Loadable"
import { ResumeCard } from "@/pages/gym/partials/ResumeCard"
import { fromSaved, type SessionState } from "@/pages/gym/session/utils/sessionHelper"
import { toDateKey } from "@/utils/date"
import { loadSavedSession } from "@/utils/savedSession"
import { toast } from "react-toastify"
import { NoteCard } from "./NoteCard"
import { WorkoutCard } from "./WorkoutCard"
import { cardSkeleton, row } from "./ui"

type Props = {
  date: Date
  isToday: boolean
  workout: ReturnType<typeof useDayWorkout>
  note: Loadable<DailyNote | null>
}

// The day's workout and its note: the unfinished, done or next workout (on a past day with none, hidden) beside the
// note on desktop, same widths as the calories row above. With no workout card the note takes the whole row.
export const WorkoutNotesRow = ({ date, isToday, workout, note }: Props) => {
  const setNote = useSetNote(date)
  const saved = isToday ? fromSaved(loadSavedSession<Partial<SessionState>>()?.session ?? null) : null

  return (
    <div className={`${row} lg:grid-cols-[1.25fr_1fr]`}>
      {workout.isPending ? (
        <Skeleton className={`${cardSkeleton} min-h-24 [grid-area:workout]`} />
      ) : saved ? (
        <ResumeCard session={saved} className="[grid-area:workout] lg:[grid-area:auto]" />
      ) : (
        (isToday || workout.done.length > 0) && (
          <WorkoutCard done={workout.done} next={workout.next} isToday={isToday} />
        )
      )}
      {note.isPending ? (
        <Skeleton className={`${cardSkeleton} min-h-32 [grid-area:note]`} />
      ) : (
        // key: a fresh card (and closed dialog) for each day.
        <NoteCard
          key={toDateKey(date)}
          note={note.data?.text ?? ""}
          saving={setNote.isPending}
          onSave={(text, onDone) =>
            setNote.mutate(text, {
              onSuccess: () => {
                toast.success("Note saved")
                onDone()
              },
              onError: () => toast.error("Note not saved, try again"),
            })
          }
        />
      )}
    </div>
  )
}
