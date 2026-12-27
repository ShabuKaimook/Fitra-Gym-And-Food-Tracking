import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { ExercisePickerSheet } from "@/components/ExercisePickerSheet"
import { PageHeader } from "@/components/PageHeader"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useFinishSession, usePreviousSets } from "@/hooks/queries/useGym"
import type { Exercise, PreviousSet } from "@/services/WorkoutService/types/Workout"
import type { DateKey } from "@/utils/date"
import { askToStartAgain } from "@/utils/askToStart"
import { clearSavedSession, saveSession } from "@/utils/savedSession"
import { cn } from "cn"
import { Play } from "lucide-react"
import { useEffect, useReducer, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useNow } from "../hooks/useNow"
import { useScrollOnFinish } from "../hooks/useScrollOnFinish"
import { AddExerciseButton } from "./AddExerciseButton"
import { AllDoneDialog } from "./AllDoneDialog"
import { DiscardWorkoutDialog } from "./DiscardWorkoutDialog"
import { ExerciseCard } from "./ExerciseCard"
import { ExerciseList } from "./ExerciseList"
import { FinishDialog } from "./FinishDialog"
import { NoteDialog } from "./NoteDialog"
import { PauseButton } from "./PauseButton"
import { RestCard } from "./RestCard"
import { SetDialog } from "./SetDialog"
import {
  activeMs,
  allDone,
  formatElapsed,
  placeholderFor,
  previousLabel,
  restLeft,
  sessionReducer,
  setProgress,
  toFinished,
  UNIT_SHORT,
  type SessionAction,
  type SessionState,
} from "../utils/sessionHelper"

// Not started: everything under each exercise's name is faded.
const locked = "[&_section>:not(:first-child)]:opacity-40 [&_section>:first-child>button]:opacity-40"

type Props = {
  date: DateKey
  /** The workout to begin, or the one already going. */
  initial: SessionState
  library: Map<string, Exercise>
  /** Last time's sets for the planned exercises; ones added during the session are fetched here. */
  previous: Record<string, PreviousSet[]>
}

// The running session (1g). Phone (and up to xl): every exercise as a card, the rest timer stuck to the
// bottom. xl: exercise list | every exercise on one surface, the rest timer stuck to the bottom of it.
// Add exercise adds to this session only; the plan stays as it is.
// Before Start and while paused the sets are faded and locked. Once started it is saved in this browser until
// Finish or Discard.
export const Session = ({ date, initial, library, previous: planned }: Props) => {
  const [state, dispatch] = useReducer(sessionReducer, initial)
  const started = state.startedAt > 0
  const phoneList = useScrollOnFinish(state)
  const now = useNow()
  const [noteFor, setNoteFor] = useState<number | null>(null)
  const [editing, setEditing] = useState<{ ex: number; set: number } | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [picking, setPicking] = useState(false)
  const ids = state.exercises.map((ex) => ex.exerciseId)
  // Keeps showing what it has while an added exercise's last sets load.
  const previous = usePreviousSets(ids).data ?? planned
  const finish = useFinishSession()
  const paused = state.pausedAt > 0
  const [discarding, setDiscarding] = useState(false)
  // Asks once, the moment the last exercise is done (not on reopening a session already there).
  const complete = allDone(state)
  const [wasComplete, setWasComplete] = useState(complete)
  const [askMore, setAskMore] = useState(false)
  if (complete !== wasComplete) {
    setWasComplete(complete)
    setAskMore(complete)
  }
  const navigate = useNavigate()
  const location = useLocation()
  const startNow = Boolean((location.state as { start?: boolean } | null)?.start)
  const start = () => dispatch({ type: "start", now: Date.now() })

  // Came from a Start workout button. The flag is then dropped, so going Back can't start another.
  useEffect(() => {
    if (!startNow) return
    dispatch({ type: "resume", now: Date.now() })
    dispatch({ type: "start", now: Date.now() })
    // ?day stays: the page is keyed by it, so dropping it would open the workout afresh.
    navigate(location.pathname + location.search, { replace: true, state: null })
  }, [startNow, location.pathname, location.search, navigate])

  useEffect(() => {
    if (state.startedAt) saveSession(date, state)
  }, [state, date])

  const worked = activeMs(state, now)
  const minutes = Math.round(worked / 60000)
  const elapsed = formatElapsed(worked)
  const togglePause = () => dispatch({ type: paused ? "resume" : "pause", now: Date.now() })
  const discard = () => {
    clearSavedSession()
    askToStartAgain()
    navigate(ROUTE_PATHS.GYM)
  }
  const progress = setProgress(state)
  const resting = state.rest && restLeft(state.rest, now) > 0 ? state.rest : null

  const save = () =>
    finish.mutate(toFinished(state, date, Date.now()), {
      onSuccess: () => {
        toast.success("Workout saved")
        navigate(ROUTE_PATHS.GYM)
      },
      onError: () => toast.error("Couldn't save the workout. Try again."),
    })

  const headerButton = (className?: string) => (
    <Button size="sm" className={className} onClick={started ? () => setFinishing(true) : start}>
      {started ? "Finish" : <Play size={14} aria-hidden />}
      {!started && "Start"}
    </Button>
  )
  const timer = (
    <span className={cn("text-sm font-extrabold tabular-nums", paused ? "text-ink-2" : "text-primary-ink")}>
      {elapsed}
    </span>
  )
  const pauseButton = (className?: string) => (
    <PauseButton paused={paused} onClick={togglePause} className={className} />
  )
  const pausedCard = paused && (
    <Card className="flex flex-col gap-2">
      <h2 className="m-0 text-xl font-extrabold tracking-tight">Paused</h2>
      <p className="m-0 text-xs text-ink-2">Your sets are kept. Come back any time.</p>
      <Button onClick={togglePause}>
        <Play size={14} aria-hidden />
        Resume
      </Button>
      <Button variant="ghost" className="text-danger" onClick={() => setDiscarding(true)}>
        Discard workout
      </Button>
    </Card>
  )
  const empty = state.exercises.length === 0 && (
    <Card className="flex flex-col items-center gap-2 py-8 text-center">
      <h2 className="m-0 type-card-title font-extrabold">No exercises yet</h2>
      <p className="m-0 text-xs text-ink-2">Add what you train today.</p>
      <AddExerciseButton variant="outline" onClick={() => setPicking(true)} />
    </Card>
  )
  const card = (i: number, labelled = false) => (
    <ExerciseCard
      key={state.exercises[i].exerciseId + i}
      ex={state.exercises[i]}
      index={i}
      previous={previous[state.exercises[i].exerciseId]}
      dispatch={dispatch}
      active={i === state.current}
      onEdit={() => setEditing({ ex: i, set: state.exercises[i].picked })}
      onNote={() => setNoteFor(i)}
      labelled={labelled}
    />
  )
  const restCard = (className: string) => (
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
        last={prev && previousLabel(prev, unit)}
        initial={{ ...(set.done ? set : placeholderFor(ex, prev)), rir: set.rir ?? "" }}
        unit={unit}
        done={set.done}
        onLog={(numbers) => apply({ type: "logSet", ex: i, set: j, ...numbers })}
        onRemove={ex.sets.length > 1 ? () => apply({ type: "removeSet", ex: i, set: j }) : undefined}
        onClose={() => setEditing(null)}
      />
    )
  }
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
      <PageHeader
        title={state.name}
        compact
        crumb="Gym /"
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
        mobileComponents={started ? [timer, pauseButton(), headerButton()] : [headerButton()]}
        pcComponents={
          started ? [timer, pauseButton("xl:hidden"), headerButton("xl:hidden")] : [headerButton("xl:hidden")]
        }
      />

      {/* Phone up to xl: every exercise, the rest timer stuck to the bottom of the screen. */}
      <div className="flex flex-col gap-3 xl:hidden">
        {pausedCard}
        {empty}
        <div
          ref={phoneList}
          inert={!started || paused}
          className={cn("flex flex-col gap-3 [&>section]:scroll-mt-20", (!started || paused) && locked)}
        >
          {state.exercises.map((_, i) => card(i))}
        </div>
        {!paused && !empty && <AddExerciseButton variant="outline" onClick={() => setPicking(true)} />}
        {(state.restAsk || resting) && restCard("sticky bottom-[calc(16px+env(safe-area-inset-bottom))] shadow-float")}
      </div>

      {/* xl: list | every exercise, joined on one surface. */}
      <div className="hidden grid-cols-[240px_minmax(0,1fr)] rounded-3xl border border-line bg-surface xl:grid">
        <div className="border-r border-line p-3">
          <ExerciseList
            started={started}
            onStart={start}
            paused={paused}
            onPause={togglePause}
            exercises={state.exercises}
            current={state.current}
            elapsed={elapsed}
            dispatch={dispatch}
            onAdd={() => setPicking(true)}
            onFinish={() => setFinishing(true)}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          {(pausedCard || empty) && <div className="px-6 pt-3">{pausedCard || empty}</div>}
          <div inert={!started || paused} className={cn("flex flex-col px-6 py-3", (!started || paused) && locked)}>
            {state.exercises.map((_, i) => card(i, true))}
          </div>
          {(state.restAsk || resting) && restCard("sticky bottom-4 mx-3 mb-3 shadow-float")}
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
          target={state.name}
          exercises={[...library.values()]}
          inDay={ids}
          onAdd={(added) =>
            dispatch({ type: "addExercises", exercises: added.map((id) => library.get(id)!).filter(Boolean) })
          }
          onClose={() => setPicking(false)}
          className="lg:m-auto lg:h-[90dvh] lg:max-w-3xl lg:rounded-4xl"
        />
      )}
      {askMore && !finishing && !picking && (
        <AllDoneDialog
          sets={progress.done}
          minutes={minutes}
          saving={finish.isPending}
          onAdd={() => setPicking(true)}
          onFinish={save}
          onClose={() => setAskMore(false)}
        />
      )}
      {discarding && <DiscardWorkoutDialog onDiscard={discard} onClose={() => setDiscarding(false)} />}
      {finishing && (
        <FinishDialog
          done={progress.done}
          total={progress.total}
          minutes={minutes}
          empty={state.planDay === null && progress.done === 0}
          saving={finish.isPending}
          onFinish={save}
          onClose={() => setFinishing(false)}
        />
      )}
    </div>
  )
}
