import { Button } from "@/components/Button"
import { ExercisePickerSheet } from "@/components/ExercisePickerSheet"
import { PageHeader } from "@/components/PageHeader"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useFinishSession, usePreviousSets, useSession } from "@/hooks/queries/useGym"
import type { Exercise, PreviousSet } from "@/services/WorkoutService/types/Workout"
import { fromDateKey, type DateKey } from "@/utils/date"
import { saveSession } from "@/utils/savedSession"
import { cn } from "cn"
import { Play } from "lucide-react"
import { useEffect, useReducer, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useNow } from "../hooks/useNow"
import { useScrollOnFinish } from "../hooks/useScrollOnFinish"
import { AddExerciseButton } from "./AddExerciseButton"
import { ExerciseCard } from "./ExerciseCard"
import { ExerciseList } from "./ExerciseList"
import { FinishDialog } from "./FinishDialog"
import { NoteDialog } from "./NoteDialog"
import { RestCard } from "./RestCard"
import { SetDialog } from "./SetDialog"
import {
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
// Before Start the sets are faded and locked. Once started it is saved in this browser until Finish.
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
  const logged = useSession(fromDateKey(date))
  const navigate = useNavigate()
  const location = useLocation()
  const startNow = Boolean((location.state as { start?: boolean } | null)?.start)
  const start = () => dispatch({ type: "start", now: Date.now() })

  // Came from a Start workout button. The flag is then dropped, so going Back can't start another.
  useEffect(() => {
    if (!startNow) return
    dispatch({ type: "start", now: Date.now() })
    // ?day stays: the page is keyed by it, so dropping it would open the workout afresh.
    navigate(location.pathname + location.search, { replace: true, state: null })
  }, [startNow, location.pathname, location.search, navigate])

  useEffect(() => {
    if (state.startedAt) saveSession(date, state)
  }, [state, date])

  const elapsed = formatElapsed(started ? now - state.startedAt : 0)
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
  const timer = <span className="text-sm font-extrabold text-primary-ink tabular-nums">{elapsed}</span>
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
        crumb="Gym /"
        backTo={ROUTE_PATHS.GYM}
        backLabel="Back to Gym"
        mobileComponents={started ? [timer, headerButton()] : [headerButton()]}
        pcComponents={started ? [timer, headerButton("xl:hidden")] : [headerButton("xl:hidden")]}
      />

      {/* Phone up to xl: every exercise, the rest timer stuck to the bottom of the screen. */}
      <div className="flex flex-col gap-3 xl:hidden">
        <div
          ref={phoneList}
          inert={!started}
          className={cn("flex flex-col gap-3 [&>section]:scroll-mt-20", !started && locked)}
        >
          {state.exercises.map((_, i) => card(i))}
        </div>
        <AddExerciseButton variant="outline" onClick={() => setPicking(true)} />
        {(state.restAsk || resting) && restCard("sticky bottom-[calc(16px+env(safe-area-inset-bottom))] shadow-float")}
      </div>

      {/* xl: list | every exercise, joined on one surface. */}
      <div className="hidden grid-cols-[240px_minmax(0,1fr)] rounded-3xl border border-line bg-surface xl:grid">
        <div className="border-r border-line p-3">
          <ExerciseList
            started={started}
            onStart={start}
            exercises={state.exercises}
            current={state.current}
            elapsed={elapsed}
            dispatch={dispatch}
            onAdd={() => setPicking(true)}
            onFinish={() => setFinishing(true)}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div inert={!started} className={cn("flex flex-col px-6 py-3", !started && locked)}>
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
      {finishing && (
        <FinishDialog
          done={progress.done}
          total={progress.total}
          minutes={Math.round((now - state.startedAt) / 60000)}
          replaces={finish.isPending ? undefined : logged.data?.name}
          saving={finish.isPending}
          onFinish={save}
          onClose={() => setFinishing(false)}
        />
      )}
    </div>
  )
}
