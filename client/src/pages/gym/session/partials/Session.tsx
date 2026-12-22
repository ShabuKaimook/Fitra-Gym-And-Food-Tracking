import { Button } from "@/components/Button"
import { ExercisePickerSheet } from "@/components/ExercisePickerSheet"
import { PageHeader } from "@/components/PageHeader"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useFinishSession, usePreviousSets } from "@/hooks/queries/useGym"
import type { Exercise, PlannedWorkout, PreviousSet } from "@/services/WorkoutService/types/Workout"
import { useReducer, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useNow } from "../hooks/useNow"
import { AddExerciseButton } from "./AddExerciseButton"
import { ExerciseCard } from "./ExerciseCard"
import { ExerciseList } from "./ExerciseList"
import { FinishDialog } from "./FinishDialog"
import { NoteDialog } from "./NoteDialog"
import { RestCard } from "./RestCard"
import { SessionStats } from "./SessionStats"
import { formatElapsed, initSession, restLeft, sessionReducer, setProgress, toFinished } from "../utils/sessionHelper"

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
  const card = (i: number, large = false) => (
    <ExerciseCard
      key={state.exercises[i].exerciseId + i}
      ex={state.exercises[i]}
      index={i}
      previous={previous[state.exercises[i].exerciseId]}
      dispatch={dispatch}
      onNote={() => setNoteFor(i)}
      large={large}
    />
  )
  const last = previous[current.exerciseId]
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
        <AddExerciseButton variant="outline" onClick={() => setPicking(true)} />
        {resting && (
          <RestCard
            rest={resting}
            now={now}
            dispatch={dispatch}
            className="sticky bottom-[calc(8px+env(safe-area-inset-bottom))] shadow-float"
          />
        )}
      </div>

      {/* xl: list | current exercise | rest and stats. */}
      <div className="hidden grid-cols-[230px_minmax(0,1fr)_270px] items-start gap-4 xl:grid">
        <ExerciseList
          exercises={state.exercises}
          current={state.current}
          elapsed={elapsed}
          dispatch={dispatch}
          onAdd={() => setPicking(true)}
          onFinish={() => setFinishing(true)}
        />

        {card(state.current, true)}

        <SessionStats rest={resting} now={now} dispatch={dispatch} last={last} progress={progress} />
      </div>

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
