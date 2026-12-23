import { Skeleton } from "@/components/Skeleton"
import { useSetNote } from "@/hooks/queries/useNote"
import type { DailyNote } from "@/services/HealthService/types/Health"
import type { useDayWorkout } from "@/hooks/queries/useDayWorkout"
import type { Loadable } from "@/types/Loadable"
import { toDateKey } from "@/utils/date"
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

// The day's workout and its note: the workout done or next (hidden when there's neither) beside the note on desktop,
// same widths as the calories row above. With no workout the note takes the whole row.
export const WorkoutNotesRow = ({ date, isToday, workout, note }: Props) => {
  const setNote = useSetNote(date)

  return (
    <div className={`${row} lg:grid-cols-[1.25fr_1fr]`}>
      {workout.isPending ? (
        <Skeleton className={`${cardSkeleton} min-h-24 [grid-area:workout]`} />
      ) : (
        (workout.done || workout.next) && <WorkoutCard done={workout.done} next={workout.next} isToday={isToday} />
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
