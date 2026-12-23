// The equipment the backend lists for exercises (the form and picker show them in this order).
export const EQUIPMENT = {
  machine: "Machine",
  dumbbell: "Dumbbell",
  barbell: "Barbell",
  cable: "Cable",
  bodyweight: "Bodyweight",
} as const

// What a set records; the app treats each one differently, so these values are fixed.
export const RECORD_TYPE = {
  weightReps: "weight-reps",
  reps: "reps",
  time: "time",
} as const

/** The most sets one exercise can have, in a plan and in a workout session. */
export const MAX_SETS = 50

/** The most reps in reserve a set can record: past this nobody can tell. */
export const MAX_RIR = 10

/** Where an exercise stands in a workout session. */
export const EXERCISE_STATUS = {
  todo: "todo",
  done: "done",
  skipped: "skipped",
} as const
