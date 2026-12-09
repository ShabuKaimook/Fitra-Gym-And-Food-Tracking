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
