import { EXERCISE_STATUS, MAX_SETS } from "@/constants/exercise"
import type { DateKey } from "@/utils/date"
import type {
  Exercise,
  FinishedSession,
  PlannedWorkout,
  PlanPosition,
  PreviousSet,
  RecordType,
  WeightUnit,
} from "@/services/WorkoutService/types/Workout"

// The workout session's state (1g) and every change to it, as plain functions so they can be tested
// without React. A set's numbers stay strings, as typed; toFinished turns them into numbers.

/** rir: reps in reserve, "" = left out; missing on sets not logged, and in workouts saved before RIR existed. */
export type SessionSet = { weight: string; reps: string; rir?: string; done: boolean }

export type SessionExercise = {
  exerciseId: string
  name: string
  /** Planned sets and target reps as written, e.g. 3 and "8–12". */
  targetSets: number
  reps: string
  restSeconds: number
  /** The plan's start weight, for an exercise never done before. */
  startWeight?: number | null
  record: RecordType
  /** null = it records no weight (reps or time only). */
  unit: WeightUnit | null
  photo?: string
  sets: SessionSet[]
  /** The set picked in the rail: the one the card shows large. */
  picked: number
  skipped: boolean
  note: string
  /** Added during the session (Add exercise), not from the plan: no target. */
  added: boolean
}

/** A running rest: when it ends (epoch ms) and how long it is in all, ±15 s included. */
export type Rest = { endsAt: number; seconds: number }

/** "Start your rest?" after logging a set: which exercise and set (0-based), and the plan's rest. */
export type RestAsk = { ex: number; set: number; seconds: number }

export type SessionState = {
  id: string
  /** The workout's name and where it comes from, kept here so changing the plan meanwhile doesn't change them. */
  name: string
  planId: string | null
  planDay: PlanPosition | null
  /** 0 until Start is pressed. */
  startedAt: number
  /** When the running pause began; 0 = not paused. */
  pausedAt: number
  /** Time spent in earlier pauses. */
  pausedMs: number
  exercises: SessionExercise[]
  /** Only ever one of these two: asking, then resting once Start is pressed. */
  restAsk: RestAsk | null
  rest: Rest | null
  /** The exercise being done: highlighted in the list and on its name. */
  current: number
}

/** What a set starts from before it's logged: last time's numbers, else the plan's start weight and the low end of
 * the target. */
export type Placeholder = { weight: string; reps: string }

export type SessionAction =
  | { type: "start"; now: number }
  | { type: "pause"; now: number }
  | { type: "resume"; now: number }
  | { type: "pickSet"; ex: number; set: number }
  | { type: "logSet"; ex: number; set: number; weight: string; reps: string; rir: string }
  | { type: "addSet"; ex: number }
  | { type: "removeSet"; ex: number; set: number }
  | { type: "skip"; ex: number }
  | { type: "note"; ex: number; note: string }
  | { type: "restStart"; now: number }
  | { type: "restAdjust"; seconds: number; now: number }
  | { type: "restSkip" }
  | { type: "select"; ex: number }
  | { type: "addExercises"; exercises: Exercise[] }

const emptySet = (): SessionSet => ({ weight: "", reps: "", done: false })

export const initSession = (workout: PlannedWorkout, library: Map<string, Exercise>, now: number): SessionState => ({
  id: crypto.randomUUID(),
  pausedAt: 0,
  pausedMs: 0,
  name: workout.name,
  planId: workout.planId,
  planDay: workout.planDay,
  startedAt: now,
  restAsk: null,
  rest: null,
  current: 0,
  exercises: workout.exercises.map((p) => {
    const ex = library.get(p.exerciseId)
    const record = ex?.record ?? "weight-reps"
    return {
      exerciseId: p.exerciseId,
      name: p.name,
      targetSets: p.sets,
      reps: p.reps,
      restSeconds: p.restSeconds,
      startWeight: p.startWeight,
      record,
      unit: record === "weight-reps" ? (ex?.weightUnit ?? "kg") : null,
      photo: ex?.photo,
      sets: Array.from({ length: p.sets }, emptySet),
      picked: 0,
      skipped: false,
      note: "",
      added: false,
    }
  }),
})

/** A workout saved in this browser, as it is today: ones begun before workouts kept their name and plan don't say. */
export const fromSaved = (saved: Partial<SessionState> | null): SessionState | null =>
  saved &&
  ({
    id: crypto.randomUUID(),
    name: "Workout",
    planId: null,
    planDay: null,
    pausedAt: 0,
    pausedMs: 0,
    ...saved,
  } as SessionState)

/** A workout with no plan behind it: it starts empty, and finishing it moves no plan on. */
export const freeSession = (): SessionState => ({
  id: crypto.randomUUID(),
  name: "Free workout",
  planId: null,
  planDay: null,
  startedAt: 0,
  pausedAt: 0,
  pausedMs: 0,
  restAsk: null,
  rest: null,
  current: 0,
  exercises: [],
})

/** Time spent paused up to `now`, the running pause included. */
const pausedFor = (s: SessionState, now: number) => s.pausedMs + (s.pausedAt ? now - s.pausedAt : 0)

/** Time worked: since Start, without the pauses. */
export const activeMs = (s: SessionState, now: number) => (s.startedAt ? now - s.startedAt - pausedFor(s, now) : 0)

/** Something was lifted and no exercise is left to do (skipped ones don't count). */
export const allDone = (s: SessionState) =>
  s.exercises.some((ex) => ex.sets.some((x) => x.done)) &&
  s.exercises.every((ex) => exerciseStatus(ex) !== EXERCISE_STATUS.todo)

/** Sets and rest an exercise added during the session starts with (the plan gives it none). */
export const ADDED_SETS = 3
export const ADDED_REST_SECONDS = 90

const fromLibrary = (ex: Exercise): SessionExercise => ({
  exerciseId: ex.id,
  name: ex.name,
  targetSets: ADDED_SETS,
  reps: "",
  restSeconds: ADDED_REST_SECONDS,
  record: ex.record,
  unit: ex.record === "weight-reps" ? (ex.weightUnit ?? "kg") : null,
  photo: ex.photo,
  sets: Array.from({ length: ADDED_SETS }, emptySet),
  picked: 0,
  skipped: false,
  note: "",
  added: true,
})

/** "8–12" → 8; "10" → 10; anything else → "". */
export const minReps = (reps: string) => reps.match(/\d+/)?.[0] ?? ""

export const placeholderFor = (ex: SessionExercise, previous: PreviousSet | undefined): Placeholder => ({
  weight: String((previous ? previous.weight : ex.startWeight) ?? ""),
  reps: previous ? String(previous.reps) : minReps(ex.reps),
})

/** Last session's set as the pop-up says it: "57.5 kg × 8, 2 RIR", or "8 reps". unit null = no weight. */
export const previousLabel = ({ weight, reps, rir }: PreviousSet, unit: string | null) =>
  (unit && weight !== null ? `${weight} ${unit} × ${reps}` : `${reps} reps`) + (rir === null ? "" : `, ${rir} RIR`)

export const exerciseStatus = (ex: SessionExercise) =>
  ex.skipped
    ? EXERCISE_STATUS.skipped
    : ex.sets.length > 0 && ex.sets.every((s) => s.done)
      ? EXERCISE_STATUS.done
      : EXERCISE_STATUS.todo

/** The first exercise after `from` still to do, else `from`. */
const nextTodo = (exercises: SessionExercise[], from: number) => {
  for (let i = 1; i <= exercises.length; i++) {
    const j = (from + i) % exercises.length
    if (exerciseStatus(exercises[j]) === EXERCISE_STATUS.todo) return j
  }
  return from
}

/** The first set still to do; `otherwise` when all are done. */
const nextOpenSet = (sets: SessionSet[], otherwise: number) => {
  const open = sets.findIndex((x) => !x.done)
  return open === -1 ? otherwise : open
}

/** Sets are done in order: only the next one can be logged. Logged ones stay open, to correct them. */
export const isSetLocked = (sets: SessionSet[], set: number) => !sets[set].done && set !== nextOpenSet(sets, set)

/** The rest question after a set is removed: gone with its set, renumbered when an earlier one went. */
const askAfterRemove = (ask: RestAsk | null, ex: number, set: number) => {
  if (ask?.ex !== ex || set > ask.set) return ask
  return set === ask.set ? null : { ...ask, set: ask.set - 1 }
}

const updateExercise = (s: SessionState, i: number, change: (ex: SessionExercise) => SessionExercise) => ({
  ...s,
  exercises: s.exercises.map((ex, j) => (j === i ? change(ex) : ex)),
})

export const sessionReducer = (s: SessionState, a: SessionAction): SessionState => {
  // Paused: nothing changes until Resume.
  if (s.pausedAt && a.type !== "resume") return s
  switch (a.type) {
    case "pause":
      // The rest ends here: it would be long over by the time they are back.
      return s.startedAt ? { ...s, pausedAt: a.now, restAsk: null, rest: null } : s
    case "resume":
      return s.pausedAt ? { ...s, pausedMs: pausedFor(s, a.now), pausedAt: 0 } : s
    case "start":
      return s.startedAt ? s : { ...s, startedAt: a.now }
    case "pickSet":
      if (isSetLocked(s.exercises[a.ex].sets, a.set)) return s
      return { ...updateExercise(s, a.ex, (ex) => ({ ...ex, picked: a.set })), current: a.ex }
    case "logSet": {
      const before = s.exercises[a.ex]
      const next = updateExercise(s, a.ex, (ex) => {
        const sets = ex.sets.map((x, j) =>
          j === a.set ? { weight: a.weight, reps: a.reps, rir: a.rir, done: true } : x,
        )
        return { ...ex, sets, picked: before.sets[a.set].done ? a.set : nextOpenSet(sets, a.set) }
      })
      // Correcting a set that was already logged: nothing new was lifted, so no rest and no moving on.
      if (before.sets[a.set].done) return next
      return {
        ...next,
        rest: null,
        restAsk: before.restSeconds > 0 ? { ex: a.ex, set: a.set, seconds: before.restSeconds } : null,
        current: exerciseStatus(next.exercises[a.ex]) === EXERCISE_STATUS.done ? nextTodo(next.exercises, a.ex) : a.ex,
      }
    }
    case "addSet":
      if (s.exercises[a.ex].sets.length >= MAX_SETS) return s
      return updateExercise(s, a.ex, (ex) => {
        const sets = [...ex.sets, emptySet()]
        return { ...ex, sets, picked: nextOpenSet(sets, ex.picked) }
      })
    case "removeSet": {
      // Keeps one set: an exercise with none could never be done. Skip is for dropping it whole.
      if (s.exercises[a.ex].sets.length <= 1) return s
      const asked = { ...s, restAsk: askAfterRemove(s.restAsk, a.ex, a.set) }
      const next = updateExercise(asked, a.ex, (ex) => {
        const sets = ex.sets.filter((_, j) => j !== a.set)
        return { ...ex, sets, picked: nextOpenSet(sets, Math.min(a.set, sets.length - 1)) }
      })
      // Removing the last open set finishes the exercise, so move on as logging it would.
      return exerciseStatus(next.exercises[a.ex]) === EXERCISE_STATUS.done &&
        exerciseStatus(s.exercises[a.ex]) !== EXERCISE_STATUS.done
        ? { ...next, current: nextTodo(next.exercises, a.ex) }
        : next
    }
    case "skip": {
      const next = updateExercise(s, a.ex, (ex) => ({ ...ex, skipped: !ex.skipped }))
      return next.exercises[a.ex].skipped ? { ...next, current: nextTodo(next.exercises, a.ex) } : next
    }
    case "note":
      return updateExercise(s, a.ex, (ex) => ({ ...ex, note: a.note }))
    case "restStart":
      return s.restAsk
        ? {
            ...s,
            restAsk: null,
            rest: { endsAt: a.now + s.restAsk.seconds * 1000, seconds: s.restAsk.seconds },
          }
        : s
    case "restAdjust": {
      if (!s.rest) return s
      const endsAt = s.rest.endsAt + a.seconds * 1000
      // Taking 15 s off the last few seconds ends the rest rather than going negative.
      if (endsAt <= a.now) return { ...s, rest: null }
      return { ...s, rest: { ...s.rest, endsAt, seconds: s.rest.seconds + a.seconds } }
    }
    case "restSkip":
      return { ...s, restAsk: null, rest: null }
    case "select":
      return { ...s, current: a.ex }
    case "addExercises":
      // At the end, for this session only: the plan doesn't change. The first one added is shown next.
      return a.exercises.length === 0
        ? s
        : { ...s, exercises: [...s.exercises, ...a.exercises.map(fromLibrary)], current: s.exercises.length }
  }
}

/** Whole seconds of rest left, 0 once it's over. Capped at the whole rest: the screen's clock runs a little
 * behind, so a new 2:00 rest would otherwise flash 2:01. */
export const restLeft = (rest: Rest | null, now: number) =>
  rest ? Math.min(rest.seconds, Math.max(0, Math.ceil((rest.endsAt - now) / 1000))) : 0

/** 84 → "1:24". */
export const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

/** Elapsed time as "00:42:18". */
export const formatElapsed = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000))
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`
}

export const doneSets = (ex: SessionExercise) => ex.sets.filter((x) => x.done)

/** Sets logged, out of every set still counted: a skipped exercise counts only the ones done before skipping. */
export const setProgress = (s: SessionState) => ({
  done: s.exercises.reduce((n, ex) => n + doneSets(ex).length, 0),
  total: s.exercises.reduce((n, ex) => n + (ex.skipped ? doneSets(ex) : ex.sets).length, 0),
})

/** What Finish saves: only sets logged, as numbers, also the ones done before skipping an exercise. */
export const toFinished = (s: SessionState, date: DateKey, now: number): FinishedSession => ({
  id: s.id,
  pausedMs: pausedFor(s, now),
  date,
  name: s.name,
  startedAt: s.startedAt,
  finishedAt: now,
  planId: s.planId,
  planDay: s.planDay,
  exercises: s.exercises.map((ex) => ({
    exerciseId: ex.exerciseId,
    name: ex.name,
    unit: ex.unit,
    skipped: ex.skipped,
    added: ex.added,
    note: ex.note.trim(),
    sets: doneSets(ex).map((x) => ({
      weight: ex.unit && x.weight !== "" ? Number(x.weight) : null,
      reps: Number(x.reps) || 0,
      // Text, so "0" (nothing left) counts as logged.
      rir: x.rir ? Number(x.rir) : null,
    })),
  })),
})

/** The unit beside a weight: "kg", "lb", "level". */
export const UNIT_SHORT: Record<WeightUnit, string> = { kg: "kg", lb: "lb", level: "level" }
