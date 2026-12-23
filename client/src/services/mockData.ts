// shortcut: sample records for Mon 16 – Thu 19 Nov 2026 (planned workouts run to Sat 28 Nov); delete this file once the services call the API.
// Days outside this range have no records, so the UI shows its empty states.
import { EQUIPMENT, RECORD_TYPE } from "@/constants/exercise"
import { toDateKey } from "@/utils/date"
import type {
  DailyCalories,
  DailyMacros,
  DailyMicronutrients,
  DailyWater,
  Food,
  FoodEntry,
  MealOption,
  Micronutrient,
  Unit,
} from "./FoodService/types/Food"
import type {
  DailyActivity,
  DailyNote,
  DailyScore,
  DailySleep,
  DailyWaist,
  DailyWeight,
} from "./HealthService/types/Health"
import type {
  Equipment,
  Exercise,
  ExerciseOptions,
  LoggedExercise,
  Muscle,
  PlannedExercise,
  PlannedWorkout,
  Split,
  TrainingPlan,
  WorkoutLog,
  WorkoutTemplate,
} from "./WorkoutService/types/Workout"

export const CALORIES: DailyCalories[] = [
  { date: "2026-11-16", eaten: 2050, target: 2200 },
  { date: "2026-11-17", eaten: 2310, target: 2200 },
  { date: "2026-11-18", eaten: 1780, target: 2200 },
  { date: "2026-11-19", eaten: 960, target: 2200 },
]

const macros = (date: string, protein: number, carbs: number, fat: number): DailyMacros => ({
  date,
  protein: { grams: protein, target: 150 },
  carbs: { grams: carbs, target: 250 },
  fat: { grams: fat, target: 75 },
})

export const MACROS: DailyMacros[] = [
  macros("2026-11-16", 140, 230, 68),
  macros("2026-11-17", 155, 262, 80),
  macros("2026-11-18", 121, 190, 60),
  macros("2026-11-19", 92, 140, 38),
]

// Name, unit, daily target, then one value per day (16, 17, 18, 19). null = not tracked.
const MICRO_ROWS: [string, string, number, (number | null)[]][] = [
  ["Fiber", "g", 30, [28, 24, 31, 14]],
  ["Sugar", "g", 50, [42, 61, 35, 38]],
  ["Sodium", "mg", 2300, [2150, 2680, 1900, 1420]],
  ["Potassium", "mg", 3500, [3100, 2900, 3400, null]],
  ["Saturated fat", "g", 20, [18, 24, 15, 9]],
  ["Cholesterol", "mg", 300, [260, 340, 210, 180]],
  ["Calcium", "mg", 1000, [870, 940, 1020, 410]],
  ["Iron", "mg", 18, [14, 16, 12, 7]],
  ["Vitamin C", "mg", 90, [110, 75, 95, 40]],
  ["Vitamin D", "µg", 20, [null, 12, null, null]],
  ["Magnesium", "mg", 400, [360, 310, 390, 150]],
  ["Zinc", "mg", 11, [10, 12, 9, 4]],
]

export const MICRONUTRIENTS: DailyMicronutrients[] = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"].map(
  (date, day) => ({
    date,
    items: MICRO_ROWS.map(([name, unit, target, values]): Micronutrient => ({
      name,
      unit,
      target,
      value: values[day],
    })),
  }),
)

// Meal groups in the order they happen in a day.
export const MEALS: MealOption[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
]

// size: typical g (ml) in one, for converting a food to a unit it has no size for.
export const UNITS: Unit[] = [
  { id: "g", label: "Grams (g)", kind: "base", size: 1 },
  { id: "ml", label: "Millilitres (ml)", kind: "base", size: 1 },
  { id: "serving", label: "Serving", kind: "portion", size: 100 },
  { id: "bowl", label: "Bowl", kind: "portion", size: 250 },
  { id: "can", label: "Can", kind: "portion", size: 325 },
  { id: "piece", label: "Piece", kind: "portion", size: 50 },
  { id: "plate", label: "Plate", kind: "portion", size: 350 },
  { id: "slice", label: "Slice", kind: "portion", size: 30 },
  { id: "teaspoon", label: "Teaspoon", kind: "portion", size: 5 },
  { id: "tablespoon", label: "Tablespoon", kind: "portion", size: 15 },
  { id: "pack", label: "Pack", kind: "portion", size: 60 },
  { id: "box", label: "Box", kind: "portion", size: 300 },
  { id: "bottle", label: "Bottle", kind: "portion", size: 500 },
  { id: "cup", label: "Cup", kind: "portion", size: 240 },
]

// Foods logged through the food log; the daily totals above stand in for older entries.
export const FOOD_ENTRIES: FoodEntry[] = []

export const FOODS: Food[] = [
  {
    id: "khao-man-gai",
    name: "Khao man gai",
    brand: null,
    unit: "g",
    per: 350,
    serving: { unit: "plate", size: 350 },
    nutrients: { calories: 640, protein: 32, carbs: 70, fat: 24, fiber: 2, sodium: 1200 },
  },
  {
    id: "chicken-rice-bowl-7-eleven",
    name: "Chicken rice bowl",
    brand: "7-Eleven",
    unit: "g",
    per: 300,
    serving: { unit: "box", size: 300 },
    nutrients: { calories: 480, protein: 28, carbs: 62, fat: 12, fiber: 1.5, sodium: 980 },
  },
  {
    id: "steamed-rice",
    name: "Steamed rice",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "bowl", size: 150 },
    nutrients: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, sodium: null },
  },
  {
    id: "hainanese-chicken",
    name: "Hainanese chicken",
    brand: null,
    unit: "g",
    per: 100,
    serving: null,
    nutrients: { calories: 215, protein: null, carbs: null, fat: null, fiber: null, sodium: null },
  },
  {
    id: "boiled-egg",
    name: "Boiled egg",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "piece", size: 50 },
    nutrients: { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, sodium: 124 },
  },
  {
    id: "pad-kra-pao",
    name: "Pad kra pao with rice",
    brand: null,
    unit: "g",
    per: 400,
    serving: { unit: "plate", size: 400 },
    nutrients: { calories: 620, protein: 30, carbs: 75, fat: 22, fiber: 3, sodium: 1500 },
  },
  {
    id: "thai-milk-tea",
    name: "Thai milk tea",
    brand: null,
    unit: "ml",
    per: 100,
    serving: { unit: "cup", size: 350 },
    nutrients: { calories: 75, protein: 1.2, carbs: 13, fat: 2, fiber: 0, sodium: null },
  },
  {
    id: "banana",
    name: "Banana",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "piece", size: 120 },
    nutrients: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, sodium: 1 },
  },
  {
    id: "coke-can",
    name: "Coca-Cola",
    brand: "Coca-Cola",
    unit: "ml",
    per: 100,
    serving: { unit: "can", size: 325 },
    nutrients: { calories: 42, protein: 0, carbs: 10.6, fat: 0, fiber: 0, sodium: 4 },
  },
  {
    id: "drinking-water-bottle",
    name: "Drinking water",
    brand: null,
    unit: "ml",
    per: 100,
    serving: { unit: "bottle", size: 600 },
    nutrients: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 },
  },
  {
    id: "white-bread",
    name: "White bread",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "slice", size: 30 },
    nutrients: { calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7, sodium: 490 },
  },
  {
    id: "peanut-butter",
    name: "Peanut butter",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "tablespoon", size: 16 },
    nutrients: { calories: 588, protein: 25, carbs: 20, fat: 50, fiber: 6, sodium: 430 },
  },
  {
    id: "sugar",
    name: "Sugar",
    brand: null,
    unit: "g",
    per: 100,
    serving: { unit: "teaspoon", size: 4 },
    nutrients: { calories: 387, protein: 0, carbs: 100, fat: 0, fiber: 0, sodium: 1 },
  },
  {
    id: "whey-protein",
    name: "Whey protein",
    brand: null,
    unit: "g",
    per: 30,
    serving: { unit: "serving", size: 30 },
    nutrients: { calories: 120, protein: 24, carbs: 3, fat: 1.5, fiber: null, sodium: 50 },
  },
  {
    id: "instant-noodles",
    name: "Instant noodles",
    brand: "Mama",
    unit: "g",
    per: 60,
    serving: { unit: "pack", size: 60 },
    nutrients: { calories: 270, protein: 5, carbs: 38, fat: 11, fiber: null, sodium: 1300 },
  },
]

export const WATER: DailyWater[] = [
  { date: "2026-11-16", liters: 2.3, target: 2.5 },
  { date: "2026-11-17", liters: 2.6, target: 2.5 },
  { date: "2026-11-18", liters: 1.9, target: 2.5 },
  { date: "2026-11-19", liters: 1.0, target: 2.5 },
]

export const SLEEP: DailySleep[] = [
  { date: "2026-11-16", minutes: 450, target: 480, quality: 7 },
  { date: "2026-11-17", minutes: 395, target: 480, quality: 5 },
  { date: "2026-11-18", minutes: 485, target: 480, quality: 8 },
  { date: "2026-11-19", minutes: 430, target: 480, quality: null },
]

// Weighed on two of the four days.
export const WEIGHT: DailyWeight[] = [
  { date: "2026-11-16", kg: 72.4 },
  { date: "2026-11-18", kg: 72.1 },
]

export const WAIST: DailyWaist[] = [
  { date: "2026-11-16", cm: 81.5 },
  { date: "2026-11-18", cm: 81 },
]

export const ENERGY: DailyScore[] = [
  { date: "2026-11-16", score: 7 },
  { date: "2026-11-17", score: 5 },
  { date: "2026-11-18", score: 8 },
]

export const RECOVERY: DailyScore[] = [
  { date: "2026-11-16", score: 6 },
  { date: "2026-11-17", score: 4 },
  { date: "2026-11-18", score: 8 },
]

export const NOTES: DailyNote[] = [
  { date: "2026-11-16", text: "Good legs session, slept a bit late." },
  { date: "2026-11-18", text: "Felt strong all day." },
]

export const ACTIVITY: DailyActivity[] = [
  { date: "2026-11-16", steps: 9800, stepsTarget: 10000, cardioMinutes: 30 },
  { date: "2026-11-17", steps: 7200, stepsTarget: 10000, cardioMinutes: null },
  { date: "2026-11-18", steps: 11240, stepsTarget: 10000, cardioMinutes: 25 },
  { date: "2026-11-19", steps: 6420, stepsTarget: 10000, cardioMinutes: null },
]

// Wednesday is a rest day: no workout planned.
// exerciseId is the library id (see ex() below: the name, lower case, dashes).
const pe = (name: string, sets: number, reps: string, restSeconds: number): PlannedExercise => ({
  exerciseId: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  sets,
  reps,
  restSeconds,
})
const PUSH: PlannedExercise[] = [
  pe("Bench press", 3, "8–12", 120),
  pe("Overhead press", 3, "6–10", 120),
  pe("Incline DB press", 3, "8–12", 90),
  pe("Lateral raise", 3, "12–15", 60),
  pe("Triceps pushdown", 3, "10–12", 60),
  pe("Cable crossover", 3, "12–15", 60),
]
const PULL: PlannedExercise[] = [
  pe("Pull-up", 3, "6–10", 120),
  pe("Barbell row", 3, "6–10", 120),
  pe("Lat pulldown", 3, "8–12", 90),
  pe("Seated cable row", 3, "10–12", 90),
  pe("Face pull", 3, "12–15", 60),
  pe("Biceps curl", 3, "10–12", 60),
]
const LEGS: PlannedExercise[] = [
  pe("Back squat", 3, "5–8", 180),
  pe("Romanian deadlift", 3, "8–10", 120),
  pe("Leg press", 3, "10–12", 90),
  pe("Leg curl", 3, "10–12", 60),
  pe("Calf raise", 4, "12–15", 60),
]
const workout = (
  date: string,
  name: string,
  minutes: number,
  exercises: PlannedExercise[],
  week: number,
  day: number,
) => ({
  date,
  name,
  minutes,
  exercises,
  planDay: { week, day },
})

// Push / Pull / Legs twice a week: week 2 of the plan, then week 3 (23 – 28 Nov).
export const WORKOUTS: PlannedWorkout[] = [
  workout("2026-11-16", "Pull day", 50, PULL, 2, 2),
  workout("2026-11-17", "Leg day", 60, LEGS, 2, 3),
  workout("2026-11-19", "Push day", 55, PUSH, 2, 4),
  workout("2026-11-23", "Push day", 55, PUSH, 3, 1),
  workout("2026-11-24", "Pull day", 50, PULL, 3, 2),
  workout("2026-11-25", "Leg day", 60, LEGS, 3, 3),
  workout("2026-11-26", "Push day", 55, PUSH, 3, 4),
  workout("2026-11-27", "Pull day", 50, PULL, 3, 5),
  workout("2026-11-28", "Leg day", 60, LEGS, 3, 6),
  // Sunday too, so "today" (29 Nov) shows a workout on Gym and Home while developing.
  workout("2026-11-29", "Push day", 55, PUSH, 3, 7),
]
// And the real today, whatever it is, so Start workout (Log menu, Gym) opens a session while developing.
const TODAY = toDateKey(new Date())
if (!WORKOUTS.some((w) => w.date === TODAY)) WORKOUTS.push(workout(TODAY, "Push day", 55, PUSH, 3, 7))

// One letter per weekday, Mon first: '-' = rest, any other letter = that day of `names` ('a' = names[0]).
const days = (pattern: string, names: string[], exercises: Record<string, string[]> = {}) =>
  [...pattern].map((c) => {
    if (c === "-") return null
    const name = names[c.charCodeAt(0) - 97]
    return { name, exerciseIds: exercises[name] ?? [] }
  })

export const SPLITS: Split[] = [
  {
    id: "my-4-day",
    name: "My 4-day",
    kind: "custom",
    days: days("ab-ab--", ["Upper", "Lower"], {
      Upper: ["bench-press", "seated-cable-row", "lateral-raise"],
      Lower: ["back-squat", "romanian-deadlift", "leg-curl"],
    }),
  },
  {
    id: "ppl",
    name: "PPL",
    kind: "builtin",
    days: days("abcabc-", ["Push", "Pull", "Legs"], {
      Push: ["bench-press", "overhead-press", "incline-db-press", "lateral-raise", "triceps-pushdown"],
      Pull: ["pull-up", "barbell-row", "seated-cable-row", "face-pull", "biceps-curl"],
      Legs: ["back-squat", "romanian-deadlift", "leg-press", "leg-curl", "calf-raise"],
    }),
  },
  {
    id: "upper-lower",
    name: "Upper / Lower",
    kind: "builtin",
    days: days("ab-ab--", ["Upper", "Lower"], {
      Upper: ["bench-press", "barbell-row", "overhead-press", "lat-pulldown"],
      Lower: ["back-squat", "romanian-deadlift", "walking-lunge", "calf-raise"],
    }),
  },
  {
    id: "full-body",
    name: "Full Body",
    kind: "builtin",
    days: days("a-b-c--", ["Full body A", "Full body B", "Full body C"], {
      "Full body A": ["back-squat", "bench-press", "barbell-row", "plank"],
      "Full body B": ["romanian-deadlift", "overhead-press", "lat-pulldown", "cable-crunch"],
      "Full body C": ["leg-press", "incline-db-press", "seated-cable-row", "calf-raise"],
    }),
  },
  {
    id: "bro",
    name: "Body part",
    kind: "builtin",
    days: days("abcde--", ["Chest", "Back", "Shoulders", "Legs", "Arms"], {
      Chest: ["bench-press", "incline-db-press", "db-fly", "cable-crossover"],
      Back: ["pull-up", "barbell-row", "lat-pulldown", "one-arm-db-row"],
      Shoulders: ["overhead-press", "lateral-raise", "face-pull"],
      Legs: ["back-squat", "leg-press", "leg-curl", "calf-raise"],
      Arms: ["biceps-curl", "triceps-pushdown"],
    }),
  },
]

const splitDays = (id: string) => SPLITS.find((s) => s.id === id)!.days
const plan = (
  id: string,
  name: string,
  splitId: string,
  status: TrainingPlan["status"],
  weeks: number,
  currentWeek: number,
): TrainingPlan => ({
  id,
  name,
  splitId,
  split: SPLITS.find((s) => s.id === splitId)!.name,
  status,
  weeks,
  currentWeek,
  schedule: [{ fromWeek: 1, days: structuredClone(splitDays(splitId)) }],
})

// One active plan; the other two use "My 4-day" so editing that split has plans to ask about.
export const PLANS: TrainingPlan[] = [
  { ...plan("hypertrophy", "Hypertrophy block", "ppl", "active", 12, 3), split: "Push / Pull / Legs" },
  // Up next, in start order: dates follow on from the plan before.
  plan("winter-cut", "Winter cut", "my-4-day", "upcoming", 8, 0),
  plan("strength-base", "Strength base", "upper-lower", "upcoming", 6, 0),
  plan("deload-1", "Deload week", "full-body", "upcoming", 1, 0),
  plan("power-phase", "Power phase", "ppl", "upcoming", 8, 0),
  plan("arm-focus", "Arm focus", "bro", "upcoming", 4, 0),
  plan("deload-2", "Deload week", "full-body", "upcoming", 1, 0),
  plan("spring-cut", "Spring cut", "my-4-day", "upcoming", 10, 0),
  plan("peak-week", "Peak week", "upper-lower", "upcoming", 2, 0),
  plan("summer-shred", "Summer shred", "ppl", "upcoming", 8, 0),
  plan("recovery-block", "Recovery block", "full-body", "upcoming", 3, 0),
  // Finished, newest first: a gap of a week or two before each later plan.
  { ...plan("autumn-bulk", "Autumn bulk", "ppl", "finished", 8, 8), startedOn: "2026-09-21", endedOn: "2026-11-15" },
  {
    ...plan("summer-cut", "Summer cut", "upper-lower", "finished", 8, 5),
    startedOn: "2026-08-10",
    endedOn: "2026-09-10",
  },
  {
    ...plan("spring-strength", "Spring strength", "my-4-day", "finished", 6, 6),
    startedOn: "2026-06-22",
    endedOn: "2026-08-02",
  },
  { ...plan("beach-prep", "Beach prep", "bro", "finished", 6, 3), startedOn: "2026-05-25", endedOn: "2026-06-11" },
  {
    ...plan("winter-bulk-25", "Winter bulk", "ppl", "finished", 12, 12),
    startedOn: "2026-02-23",
    endedOn: "2026-05-17",
  },
  {
    ...plan("fall-reset", "Fall reset", "full-body", "finished", 4, 4),
    startedOn: "2026-01-19",
    endedOn: "2026-02-15",
  },
  {
    ...plan("knee-rehab", "Knee rehab", "upper-lower", "finished", 6, 2),
    startedOn: "2025-12-29",
    endedOn: "2026-01-08",
  },
  {
    ...plan("first-split", "First split", "full-body", "finished", 8, 8),
    startedOn: "2025-10-27",
    endedOn: "2025-12-21",
  },
  { ...plan("push-pull", "Push pull trial", "ppl", "finished", 4, 1), startedOn: "2025-10-13", endedOn: "2025-10-16" },
  {
    ...plan("starter", "Starter block", "full-body", "finished", 6, 6),
    startedOn: "2025-08-25",
    endedOn: "2025-10-05",
  },
]

export const EXERCISE_OPTIONS: ExerciseOptions = {
  muscles: ["Chest", "Back", "Shoulders", "Legs", "Arms", "Core"],
  equipment: Object.values(EQUIPMENT),
  secondaryMuscles: [
    "Biceps",
    "Rear delts",
    "Traps",
    "Forearms",
    "Lats",
    "Triceps",
    "Front delts",
    "Abs",
    "Glutes",
    "Quads",
    "Hamstrings",
    "Calves",
  ],
  recordTypes: [
    { value: RECORD_TYPE.weightReps, label: "Weight and reps" },
    { value: RECORD_TYPE.reps, label: "Reps only" },
    { value: RECORD_TYPE.time, label: "Time" },
  ],
  weightUnits: [
    { value: "kg", label: "Kilograms (kg)" },
    { value: "lb", label: "Pounds (lb)" },
    { value: "level", label: "Pin level (machine stack)" },
  ],
}

const ex = (name: string, muscle: Muscle, equipment: Equipment, favourite = false): Exercise => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  muscle,
  secondary: [],
  equipment,
  record: equipment === EQUIPMENT.bodyweight ? RECORD_TYPE.reps : RECORD_TYPE.weightReps,
  weightUnit: equipment === EQUIPMENT.bodyweight ? null : "kg",
  howTo: "",
  favourite,
  custom: false,
})

export const EXERCISES: Exercise[] = [
  ex("Bench press", "Chest", "Barbell", true),
  ex("Incline DB press", "Chest", "Dumbbell", true),
  ex("DB bench press", "Chest", "Dumbbell", true),
  ex("DB fly", "Chest", "Dumbbell"),
  ex("Pullover", "Chest", "Dumbbell"),
  ex("Squeeze press", "Chest", "Dumbbell"),
  ex("Chest press machine", "Chest", "Machine"),
  ex("Cable crossover", "Chest", "Cable"),
  ex("Push-up", "Chest", EQUIPMENT.bodyweight),
  ex("Pull-up", "Back", EQUIPMENT.bodyweight, true),
  ex("Barbell row", "Back", "Barbell", true),
  ex("Lat pulldown", "Back", "Cable"),
  ex("Seated cable row", "Back", "Cable", true),
  ex("One-arm DB row", "Back", "Dumbbell"),
  ex("Overhead press", "Shoulders", "Barbell", true),
  ex("Lateral raise", "Shoulders", "Dumbbell", true),
  ex("Face pull", "Shoulders", "Cable"),
  ex("Back squat", "Legs", "Barbell", true),
  ex("Romanian deadlift", "Legs", "Barbell", true),
  ex("Leg press", "Legs", "Machine"),
  ex("Leg curl", "Legs", "Machine"),
  ex("Walking lunge", "Legs", "Dumbbell"),
  ex("Calf raise", "Legs", "Machine"),
  ex("Biceps curl", "Arms", "Dumbbell"),
  ex("Triceps pushdown", "Arms", "Cable"),
  ex("Plank", "Core", EQUIPMENT.bodyweight),
  ex("Cable crunch", "Core", "Cable"),
]

export const TEMPLATES: WorkoutTemplate[] = [
  { id: "quick-upper", name: "Quick upper" },
  { id: "arms", name: "Arms finisher" },
  { id: "hotel", name: "Hotel gym" },
]

// Sets as text: "60x10@3" = 60 kg, 10 reps, 3 RIR; "8@2" = no weight; no @ = RIR not logged.
const logged = (name: string, sets: string, fewerReps = 0, extra: Partial<LoggedExercise> = {}): LoggedExercise => {
  const { id, weightUnit } = EXERCISES.find((e) => e.name === name)!
  return {
    exerciseId: id,
    name,
    unit: weightUnit,
    skipped: false,
    added: false,
    note: "",
    sets: sets
      .split(" ")
      .filter(Boolean)
      .map((text) => {
        const [, weight, reps, rir] = text.match(/^(?:([\d.]+)x)?(\d+)(?:@(\d+))?$/)!
        return {
          weight: weight === undefined ? null : Number(weight),
          reps: Number(reps) - fewerReps,
          rir: rir === undefined ? null : Number(rir),
        }
      }),
    ...extra,
  }
}
const pushSets = (fewer = 0) => [
  logged("Bench press", "60x10@3 60x9@2 57.5x8@1", fewer),
  logged("Overhead press", "40x8@2 40x7@1 37.5x7@0", fewer),
  logged("Incline DB press", "24x10@2 24x10@1 24x8@1", fewer),
  logged("Lateral raise", "10x15@2 10x14@1 10x12@0", fewer),
  logged("Triceps pushdown", "30x12@2 30x12@1 30x10", fewer),
]
const pullSets = (fewer = 0) => [
  logged("Pull-up", "8@2 7@1 6@0", fewer),
  logged("Barbell row", "60x10@2 60x9@1 60x8@1", fewer),
  logged("Lat pulldown", "55x12@2 55x10@1 50x10@1", fewer),
  logged("Seated cable row", "50x12@2 50x11@1 50x10@1", fewer),
  logged("Face pull", "20x15@3 20x14@2 20x13@1", fewer),
  logged("Biceps curl", "12x12@2 12x11@1 12x10@0", fewer),
]
const legSets = (fewer = 0) => [
  logged("Back squat", "90x8@2 90x7@1 90x6@1", fewer),
  logged("Romanian deadlift", "80x10@2 80x9@2 80x8@1", fewer),
  logged("Leg press", "140x12@2 140x11@1 140x10@1", fewer),
  logged("Leg curl", "40x12@2 40x11@1 40x10@0", fewer),
  logged("Calf raise", "60x15@2 60x14@1 60x13@1 60x12@0", fewer),
]
const log = (
  date: string,
  name: string,
  week: number,
  day: number,
  minutes: number,
  exercises: LoggedExercise[],
): WorkoutLog => ({
  date,
  name,
  minutes,
  planDay: { week, day },
  split: "Push / Pull / Legs",
  plan: "Hypertrophy block",
  exercises,
})

// Every finished workout (History, last session, last time's sets).
export const SESSIONS: WorkoutLog[] = [
  log("2026-11-16", "Pull day", 2, 2, 52, pullSets(3)),
  log("2026-11-17", "Leg day", 2, 3, 64, legSets(3)),
  log("2026-11-19", "Push day", 2, 4, 57, pushSets(3)),
  log("2026-11-23", "Push day", 3, 1, 59, pushSets(3)),
  log("2026-12-08", "Pull day", 2, 2, 57, pullSets(2)),
  log("2026-12-09", "Leg day", 2, 3, 66, legSets(1)),
  log("2026-12-10", "Push day", 2, 4, 63, pushSets(2)),
  log("2026-12-12", "Pull day", 2, 5, 58, pullSets(1)),
  log("2026-12-14", "Push day", 3, 1, 60, pushSets(1)),
  log("2026-12-15", "Pull day", 3, 2, 58, pullSets(1)),
  log("2026-12-16", "Leg day", 3, 3, 68, legSets()),
  // The one in the design: a note, an exercise added that day and one skipped.
  log("2026-12-17", "Push day", 3, 4, 62, [
    ...pushSets().map((e) => (e.name === "Overhead press" ? { ...e, note: "Left shoulder a bit tight" } : e)),
    logged("Pull-up", "8@2 7@1", 0, { added: true }),
    logged("Cable crossover", "", 0, { skipped: true }),
  ]),
  log("2026-12-19", "Pull day", 3, 5, 59, pullSets()),
  log("2026-12-21", "Push day", 4, 1, 64, pushSets()),
]
