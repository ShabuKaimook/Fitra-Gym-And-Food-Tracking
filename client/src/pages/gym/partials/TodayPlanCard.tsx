import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import type { PlannedWorkout } from "@/services/WorkoutService/types/Workout"
import { muted } from "@/pages/home/partials/ui"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { Play, Timer } from "lucide-react"

// How many exercises the card lists before "+3 more".
const SHOWN = 3

// 120 → "2:00", 90 → "90s": two minutes or more reads as a clock, less as seconds (as in 1e).
const formatRest = (s: number) => (s >= 120 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}s`)

// Asks first (useStartWorkout), then opens that day's session.
const StartButton = ({ date }: { date: string }) => {
  const startWorkout = useStartWorkout()
  return (
    <Button className="flex-none" onClick={() => startWorkout(date)}>
      <Play size={14} aria-hidden />
      Start workout
    </Button>
  )
}

// Today's planned workout (1e), under the Gym page's "Today" header: a white card with the workout name,
// Start workout and the exercises with sets, reps and rest; the same on every screen.
// workout null = rest day: just "Rest day" and a note.
export const TodayPlanCard = ({ workout }: { workout: PlannedWorkout | null }) => {
  if (!workout) {
    return (
      <Card className="flex flex-col gap-0.5">
        <h3 className="m-0 text-lg font-extrabold tracking-tight">Rest day</h3>
        <p className={`${muted} m-0`}>Nothing planned. Rest up, or start a workout from a template.</p>
      </Card>
    )
  }

  const { planDay, exercises } = workout
  const more = exercises.length - SHOWN
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {planDay && (
            <div className="text-xs font-bold text-ink-2">
              Week {planDay.week} day {planDay.day}
            </div>
          )}
          <h3 className="m-0 truncate text-xl font-extrabold tracking-tight">{workout.name}</h3>
        </div>
        <StartButton date={workout.date} />
      </div>

      <table className="w-full border-collapse type-body">
        <thead className="sr-only">
          <tr>
            <th>Exercise</th>
            <th>Sets</th>
            <th>Reps</th>
            <th>Rest</th>
          </tr>
        </thead>
        <tbody>
          {exercises.slice(0, SHOWN).map((e) => (
            <tr key={e.name} className="text-ink-2 tabular-nums">
              <td className="py-1 pr-3 font-bold text-ink">{e.name}</td>
              <td className="w-16 py-1 whitespace-nowrap">{e.sets} sets</td>
              <td className="w-14 py-1 whitespace-nowrap">{e.reps}</td>
              <td className="w-14 py-1 whitespace-nowrap">
                <span className="inline-flex items-center gap-1">
                  <Timer size={13} aria-hidden />
                  <span className="sr-only">rest</span>
                  {formatRest(e.restSeconds)}
                </span>
              </td>
            </tr>
          ))}
          {more > 0 && (
            <tr>
              <td className="pt-1 text-ink-2">+{more} more</td>
            </tr>
          )}
        </tbody>
      </table>
    </Card>
  )
}
