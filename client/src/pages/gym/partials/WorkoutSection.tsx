import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { Skeleton } from "@/components/Skeleton"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import type { useDayWorkout } from "@/hooks/queries/useDayWorkout"
import { fromSaved, type SessionState } from "@/pages/gym/session/utils/sessionHelper"
import { muted } from "@/pages/home/partials/ui"
import { loadSavedSession } from "@/utils/savedSession"
import { Play } from "lucide-react"
import { DoneCard } from "./DoneCard"
import { NextWorkoutCard } from "./NextWorkoutCard"
import { ResumeCard } from "./ResumeCard"

type Props = { date: Date; isToday: boolean; workout: ReturnType<typeof useDayWorkout> }

// Today: the unfinished workout, else the ones done, else the plan's next. Another day: the workouts logged then.
export const WorkoutSection = ({ date, isToday, workout: { isPending, done, next } }: Props) => {
  const startWorkout = useStartWorkout()
  const saved = isToday ? fromSaved(loadSavedSession<Partial<SessionState>>()?.session ?? null) : null
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long" })
  const title = !isToday ? weekday : saved || done.length ? "Today" : "Next workout"
  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <h2 className="m-0 type-card-title font-extrabold">{title}</h2>
      {isPending ? (
        <Skeleton className="h-44 rounded-3xl" />
      ) : saved || done.length ? (
        <>
          {saved && <ResumeCard session={saved} />}
          {done.map((w, i) => (
            <DoneCard
              key={w.id}
              workout={w}
              label={isToday ? "Done today" : "Done"}
              next={!saved && i === done.length - 1 ? next : null}
            />
          ))}
        </>
      ) : next ? (
        <NextWorkoutCard workout={next} />
      ) : (
        <Card className="flex flex-col gap-0.5">
          <h3 className="m-0 text-lg font-extrabold tracking-tight">{isToday ? "Nothing next yet" : "No workout"}</h3>
          <p className={`${muted} m-0`}>
            {isToday ? "Start a plan and its next workout shows here." : "Nothing was logged this day."}
          </p>
          {isToday && (
            <Button size="sm" className="mt-2 self-start" onClick={() => startWorkout()}>
              <Play size={14} aria-hidden />
              Start workout
            </Button>
          )}
        </Card>
      )}
    </section>
  )
}
