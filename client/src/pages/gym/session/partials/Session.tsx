import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { PageHeader } from "@/components/PageHeader"
import { ProgressBar } from "@/components/ProgressBar"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { ExercisePickerSheet } from "@/components/ExercisePickerSheet"
import { useFinishSession, usePreviousSets } from "@/hooks/queries/useGym"
import type { Exercise, PlannedWorkout, PreviousSet } from "@/services/WorkoutService/types/Workout"
import { cn } from "cn"
import { Check, ChevronRight, Minus, Plus } from "lucide-react"
import { useReducer, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useNow } from "../hooks/useNow"
import {
  exerciseStatus,
  formatElapsed,
  initSession,
  placeholderFor,
  restLeft,
  sessionReducer,
  setProgress,
  toFinished,
  UNIT_SHORT,
  type SessionAction,
} from "../session"
import { ExerciseCard } from "./ExerciseCard"
import { FinishDialog } from "./FinishDialog"
import { NoteDialog } from "./NoteDialog"
import { RestCard } from "./RestCard"
import { SetDialog } from "./SetDialog"

type Props = {
  workout: PlannedWorkout
  library: Map<string, Exercise>
  /** Last time's sets for the planned exercises; ones added during the session are fetched here. */
  previous: Record<string, PreviousSet[]>
}

// The running session (1g). Phone (and up to xl): every exercise as a card, the rest timer stuck to the
// bottom. xl: exercise list | the current exercise | rest, last time and progress.
// Add exercise adds to this session only; the plan stays as it is.
// shortcut: the session lives in memory only, so a reload starts it again.
export const Session = ({ workout, library, previous: planned }: Props) => {
  const [state, dispatch] = useReducer(sessionReducer, null, () => initSession(workout, library, Date.now()))
  const now = useNow()
  const [noteFor, setNoteFor] = useState<number | null>(null)
  const [editing, setEditing] = useState<{ ex: number; set: number } | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [picking, setPicking] = useState(false)
  const ids = state.exercises.map((ex) => ex.exerciseId)
  // Keeps showing what it has while an added exercise's last sets load.
  const previous = usePreviousSets(ids).data ?? planned
  const finish = useFinishSession()
  const navigate = useNavigate()

  const elapsed = formatElapsed(now - state.startedAt)
  const progress = setProgress(state)
  const resting = state.rest && restLeft(state.rest, now) > 0 ? state.rest : null
  const current = state.exercises[state.current]

  const save = () =>
    finish.mutate(toFinished(state, workout, Date.now()), {
      onSuccess: () => {
        toast.success("Workout saved")
        navigate(ROUTE_PATHS.GYM)
      },
      onError: () => toast.error("Couldn't save the workout. Try again."),
    })

  const finishButton = (className?: string) => (
    <Button size="sm" className={className} onClick={() => setFinishing(true)}>
      Finish
    </Button>
  )
  const timer = <span className="text-sm font-extrabold text-primary-ink tabular-nums">{elapsed}</span>
  const card = (i: number) => (
    <ExerciseCard
      key={state.exercises[i].exerciseId + i}
      ex={state.exercises[i]}
      index={i}
      previous={previous[state.exercises[i].exerciseId]}
      dispatch={dispatch}
      active={i === state.current}
      onEdit={() => setEditing({ ex: i, set: state.exercises[i].picked })}
      onNote={() => setNoteFor(i)}
    />
  )
  const restCard = (className?: string) => (
    <RestCard ask={state.restAsk} rest={resting} now={now} dispatch={dispatch} className={className} />
  )
  const setDialog = ({ ex: i, set: j }: { ex: number; set: number }) => {
    const ex = state.exercises[i]
    const set = ex.sets[j]
    const prev = previous[ex.exerciseId]?.[j]
    const unit = ex.unit && UNIT_SHORT[ex.unit]
    // Unmounts it at once: its close event comes late, and a quick next tap on the pencil would be lost.
    const apply = (action: SessionAction) => {
      dispatch(action)
      setEditing(null)
    }
    return (
      <SetDialog
        n={j + 1}
        last={prev && (unit && prev.weight != null ? `${prev.weight} ${unit} × ${prev.reps}` : `${prev.reps} reps`)}
        initial={set.done ? set : placeholderFor(ex, prev)}
        unit={unit}
        done={set.done}
        onLog={(numbers) => apply({ type: "logSet", ex: i, set: j, ...numbers })}
        onRemove={ex.sets.length > 1 ? () => apply({ type: "removeSet", ex: i, set: j }) : undefined}
        onClose={() => setEditing(null)}
      />
    )
  }
  const last = previous[current.exerciseId]
  const addButton = (className?: string) => (
    <Button variant={className ? "ghost" : "outline"} className={className} onClick={() => setPicking(true)}>
      <Plus size={16} aria-hidden />
      Add exercise
    </Button>
  )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
      <PageHeader
        title={workout.name}
        crumb="Gym /"
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
        mobileComponents={[timer, finishButton()]}
        pcComponents={[timer, finishButton("xl:hidden")]}
      />

      {/* Phone up to xl: every exercise, the rest timer stuck to the bottom of the screen. */}
      <div className="flex flex-col gap-3 xl:hidden">
        {state.exercises.map((_, i) => card(i))}
        {addButton()}
        {(state.restAsk || resting) && restCard("sticky bottom-[calc(16px+env(safe-area-inset-bottom))] shadow-float")}
      </div>

      {/* xl: list | current exercise | rest and stats. */}
      <div className="hidden grid-cols-[230px_minmax(0,1fr)_270px] items-start gap-4 xl:grid">
        <Card as="nav" aria-label="Exercises" className="flex flex-col gap-1 p-3">
          <div className="px-2 pt-1 text-xs font-bold text-ink-2">Session</div>
          <div className="px-2 pb-2 text-2xl font-extrabold tracking-tight tabular-nums">{elapsed}</div>
          {state.exercises.map((ex, i) => {
            const status = exerciseStatus(ex)
            return (
              <Button
                key={ex.exerciseId + i}
                variant="plain"
                size="none"
                aria-current={i === state.current ? "step" : undefined}
                onClick={() => dispatch({ type: "select", ex: i })}
                className={cn(
                  "min-h-10 justify-start gap-2 rounded-xl px-2 text-left text-sm font-bold whitespace-normal",
                  i === state.current ? "bg-primary-50 text-primary-ink" : "text-ink hover:bg-surface-2",
                  status === "skipped" && "text-ink-3 line-through",
                )}
              >
                {status === "done" ? (
                  <Check size={15} className="flex-none text-activity" aria-label="Done" />
                ) : i === state.current ? (
                  <ChevronRight size={15} className="flex-none" aria-hidden />
                ) : (
                  <Minus size={15} className="flex-none text-ink-3" aria-hidden />
                )}
                {ex.name}
              </Button>
            )
          })}
          {addButton("justify-start rounded-xl px-2")}
          <Button className="mt-3" onClick={() => setFinishing(true)}>
            Finish workout
          </Button>
        </Card>

        {card(state.current)}

        <div className="flex flex-col gap-3">
          {state.restAsk || resting ? (
            restCard()
          ) : (
            <Card tone="muted" className="text-sm text-ink-2">
              Log a set and it asks if you want to rest.
            </Card>
          )}
          <Card tone="muted" className="flex flex-col gap-1">
            <h3 className="m-0 text-sm font-extrabold">Last time</h3>
            <p className="m-0 text-sm text-ink-2 tabular-nums">
              {last
                ? last.map((p) => (p.weight != null ? `${p.weight} × ${p.reps}` : `${p.reps} reps`)).join(", ")
                : "First time doing this one"}
            </p>
          </Card>
          <Card tone="muted" className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <h3 className="m-0 text-sm font-extrabold">Sets</h3>
              <b className="tabular-nums">
                {progress.done} / {progress.total}
              </b>
            </div>
            <ProgressBar value={progress.done} max={progress.total} color="var(--color-activity)" />
          </Card>
        </div>
      </div>

      {editing && setDialog(editing)}
      {noteFor !== null && (
        <NoteDialog
          exercise={state.exercises[noteFor].name}
          note={state.exercises[noteFor].note}
          onSave={(note) => dispatch({ type: "note", ex: noteFor, note })}
          onClose={() => setNoteFor(null)}
        />
      )}
      {picking && (
        <ExercisePickerSheet
          target={workout.name}
          exercises={[...library.values()]}
          inDay={ids}
          onAdd={(added) =>
            dispatch({ type: "addExercises", exercises: added.map((id) => library.get(id)!).filter(Boolean) })
          }
          onClose={() => setPicking(false)}
          className="lg:m-auto lg:h-[90dvh] lg:max-w-3xl lg:rounded-4xl"
        />
      )}
      {finishing && (
        <FinishDialog
          done={progress.done}
          total={progress.total}
          minutes={Math.round((now - state.startedAt) / 60000)}
          saving={finish.isPending}
          onFinish={save}
          onClose={() => setFinishing(false)}
        />
      )}
    </div>
  )
}
