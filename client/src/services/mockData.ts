// shortcut: sample records for Mon 16 – Thu 19 Nov 2026 (food and water also 26 Dec – 31 Jan 2027), workouts up to Mon 21 Dec; delete this file once the services call the API.
// Days outside this range have no records, so the UI shows its empty states.
import { EQUIPMENT, RECORD_TYPE } from "@/constants/exercise"
import { addDays, fromDateKey, toDateKey } from "@/utils/date"
import type {
  DailyCalories,
  DailyMacros,
  DailyMicronutrients,
  DailyWater,
  Food,
  Goals,
  FoodEntry,
  Meal,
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
  PlanDay,
  PlanRest,
  PlanTarget,
  RecommendedPlan,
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

export const GOALS: Goals = {
  calories: 2200,
  protein: 150,
  carbs: 250,
  fat: 75,
  waterLiters: 2.5,
  micros: { fiber: 30, sugar: 50, sodium: 2300, potassium: 3500 },
}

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

let entryCount = 0
export const newEntryId = () => `entry-${++entryCount}`

// Foods logged through the food log; the daily totals above stand in for older entries.
export const FOOD_ENTRIES: FoodEntry[] = [
  // Add up to 19 Nov's totals above.
  {
    id: newEntryId(),
    date: "2026-11-19",
    meal: "breakfast",
    foodId: "hainanese-chicken",
    name: "Hainanese chicken",
    amount: 150,
    unit: "g",
    calories: 320,
    protein: 60,
    carbs: 70,
    fat: 14,
  },
  {
    id: newEntryId(),
    date: "2026-11-19",
    meal: "lunch",
    foodId: "khao-man-gai",
    name: "Khao man gai",
    amount: 350,
    unit: "g",
    calories: 640,
    protein: 32,
    carbs: 70,
    fat: 24,
  },
]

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

// Sample days from 26 Dec 2026 to 31 Jan 2027, cycling through the menus below; each day's totals add up from its entries.
const SAMPLE_MENUS: [Meal, string, number][][] = [
  [
    ["breakfast", "boiled-egg", 100],
    ["breakfast", "white-bread", 60],
    ["lunch", "khao-man-gai", 350],
    ["dinner", "pad-kra-pao", 400],
    ["snacks", "banana", 120],
  ],
  [
    ["breakfast", "whey-protein", 30],
    ["breakfast", "banana", 120],
    ["lunch", "chicken-rice-bowl-7-eleven", 300],
    ["snacks", "thai-milk-tea", 350],
  ],
  [
    ["breakfast", "white-bread", 60],
    ["breakfast", "peanut-butter", 32],
    ["lunch", "pad-kra-pao", 400],
    ["dinner", "khao-man-gai", 350],
    ["dinner", "boiled-egg", 50],
    ["snacks", "coke-can", 325],
  ],
  [
    ["lunch", "instant-noodles", 60],
    ["lunch", "boiled-egg", 100],
    ["dinner", "chicken-rice-bowl-7-eleven", 300],
    ["snacks", "whey-protein", 30],
  ],
  [
    ["breakfast", "khao-man-gai", 350],
    ["lunch", "pad-kra-pao", 400],
    ["dinner", "steamed-rice", 150],
    ["dinner", "boiled-egg", 150],
    ["snacks", "thai-milk-tea", 350],
  ],
]
const SAMPLE_WATER = [1.8, 2.6, 2.1, 1.4, 2.5, 3, 0.9]

const round1 = (n: number) => Math.round(n * 10) / 10

for (let i = 0; i < 37; i++) {
  const date = toDateKey(addDays(fromDateKey("2026-12-26"), i))
  const entries = SAMPLE_MENUS[i % SAMPLE_MENUS.length].map(([meal, id, amount]): FoodEntry => {
    const food = FOODS.find((f) => f.id === id)!
    const scaled = (n: number | null | undefined) => (n == null ? null : round1((n * amount) / food.per))
    const { calories, protein, carbs, fat, fiber, sodium } = food.nutrients
    return {
      id: newEntryId(),
      date,
      meal,
      foodId: id,
      name: food.name,
      amount,
      unit: food.unit,
      calories: Math.round((calories * amount) / food.per),
      protein: scaled(protein),
      carbs: scaled(carbs),
      fat: scaled(fat),
      fiber: scaled(fiber),
      sodium: scaled(sodium),
    }
  })
  const total = (key: "calories" | "protein" | "carbs" | "fat" | "fiber" | "sodium") =>
    round1(entries.reduce((sum, e) => sum + (e[key] ?? 0), 0))
  FOOD_ENTRIES.push(...entries)
  CALORIES.push({ date, eaten: total("calories"), target: 2200 })
  MACROS.push(macros(date, total("protein"), total("carbs"), total("fat")))
  // Fiber and sodium come from the entries, so removing one takes off what it put in; the rest is sample data.
  const summed: Record<string, number> = { Fiber: total("fiber"), Sodium: total("sodium") }
  const items = MICRONUTRIENTS[i % 4].items.map((m) => ({ ...m, value: summed[m.name] ?? m.value }))
  MICRONUTRIENTS.push({ date, items })
  WATER.push({ date, liters: SAMPLE_WATER[i % SAMPLE_WATER.length], target: 2.5 })
}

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

// An exercise in a plan day, as text: "3x8-12 60kg 120s" = 3 sets of 8–12, from 60 kg, 2:00 rest. No kg = none set;
// no rest = the plan's default. The id is the library's (see ex() below: the name, lower case, dashes).
const target = (name: string, text: string): PlanTarget => {
  const [, sets, min, max, weight, rest] = text.match(/^(\d+)x(\d+)-(\d+)(?: ([\d.]+)kg)?(?: (\d+)s)?$/)!
  return {
    exerciseId: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    sets: Number(sets),
    repsMin: Number(min),
    repsMax: Number(max),
    startWeight: weight ? Number(weight) : null,
    restSeconds: rest ? Number(rest) : null,
  }
}
const day = (name: string, exercises: Record<string, string>): PlanDay => ({
  name,
  exercises: Object.entries(exercises).map(([exercise, text]) => target(exercise, text)),
})

const PUSH = day("Push", {
  "Bench press": "3x8-12 60kg 120s",
  "Overhead press": "3x6-10 40kg 120s",
  "Incline DB press": "3x8-12 24kg",
  "Lateral raise": "3x12-15 10kg 60s",
  "Triceps pushdown": "3x10-12 30kg 60s",
})
const PULL = day("Pull", {
  "Pull-up": "3x6-10 120s",
  "Barbell row": "3x6-10 60kg 120s",
  "Seated cable row": "3x10-12 50kg",
  "Face pull": "3x12-15 20kg 60s",
  "Biceps curl": "3x10-12 12kg 60s",
})
const LEGS = day("Legs", {
  "Back squat": "3x5-8 90kg 180s",
  "Romanian deadlift": "3x8-10 80kg 120s",
  "Leg press": "3x10-12 140kg",
  "Leg curl": "3x10-12 40kg 60s",
  "Calf raise": "4x12-15 60kg 60s",
})
const UPPER = day("Upper", {
  "Bench press": "3x8-12 60kg 120s",
  "Barbell row": "3x8-12 55kg 120s",
  "Overhead press": "3x6-8 40kg 120s",
  "Lat pulldown": "3x8-12 50kg",
})
const LOWER = day("Lower", {
  "Back squat": "3x5-8 90kg 180s",
  "Romanian deadlift": "3x8-10 80kg 120s",
  "Walking lunge": "3x10-12 16kg",
  "Calf raise": "4x12-15 60kg 60s",
})
const FULL_BODY = [
  day("Full body A", {
    "Back squat": "3x5-8 180s",
    "Bench press": "3x8-12 120s",
    "Barbell row": "3x8-12",
    "Biceps curl": "3x8-12 60s",
  }),
  day("Full body B", {
    "Romanian deadlift": "3x8-10 120s",
    "Overhead press": "3x6-10 120s",
    "Lat pulldown": "3x8-12",
    "Cable crunch": "3x12-15 60s",
  }),
  day("Full body C", {
    "Leg press": "3x10-12 120s",
    "Incline DB press": "3x8-12",
    "Seated cable row": "3x10-12",
    "Calf raise": "3x12-15 60s",
  }),
]
const BODY_PART = [
  day("Chest", {
    "Bench press": "4x6-10 120s",
    "Incline DB press": "3x8-12",
    "DB fly": "3x10-12",
    "Cable crossover": "3x12-15 60s",
  }),
  day("Back", {
    "Pull-up": "4x6-10 120s",
    "Barbell row": "3x8-12 120s",
    "Lat pulldown": "3x8-12",
    "One-arm DB row": "3x10-12",
  }),
  day("Shoulders", { "Overhead press": "4x6-10 120s", "Lateral raise": "4x12-15 60s", "Face pull": "3x12-15 60s" }),
  day("Legs", {
    "Back squat": "4x5-8 180s",
    "Leg press": "3x10-12 120s",
    "Leg curl": "3x10-12",
    "Calf raise": "4x12-15 60s",
  }),
  day("Arms", { "Biceps curl": "4x8-12", "Triceps pushdown": "4x8-12" }),
]

const PPL = [PUSH, PULL, LEGS, PUSH, PULL, LEGS]
const UPPER_LOWER = [UPPER, LOWER, UPPER, LOWER]
// Ready-made plans carry no weights: those are the user's own.
const noWeights = (days: PlanDay[]) =>
  days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e, startWeight: null })) }))

export const RECOMMENDED_PLANS: RecommendedPlan[] = [
  { id: "ppl", name: "PPL", days: noWeights(PPL) },
  { id: "upper-lower", name: "Upper / Lower", days: noWeights(UPPER_LOWER) },
  { id: "full-body", name: "Full Body", days: FULL_BODY },
  { id: "body-part", name: "Body part", days: BODY_PART },
]

const REST: PlanRest = { seconds: 90, autoStart: true, alertAtEnd: true, notifyAtEnd: false }
const upcoming = (id: string, name: string, days: PlanDay[], weeks: number, startDate: string): TrainingPlan => ({
  id,
  name,
  status: "upcoming",
  weeks,
  currentWeek: 0,
  nextDay: 1,
  schedule: [{ fromWeek: 1, days }],
  rest: REST,
  startDate,
})
/** `week`: the week it was ended early in; without it, it ran to the end. */
const finished = (
  id: string,
  name: string,
  days: PlanDay[],
  weeks: number,
  startDate: string,
  endedOn: string,
  week?: number,
): TrainingPlan => ({
  ...upcoming(id, name, days, weeks, startDate),
  status: "finished",
  currentWeek: week ?? weeks,
  endedOn,
  endedEarly: week !== undefined,
})

export const PLANS: TrainingPlan[] = [
  // The last workout below is week 4 day 1, so day 2 is next.
  {
    ...upcoming("hypertrophy", "Hypertrophy block", PPL, 12, "2026-11-30"),
    status: "active",
    currentWeek: 4,
    nextDay: 2,
  },
  // Up next, one after another.
  upcoming("winter-cut", "Winter cut", UPPER_LOWER, 8, "2027-02-22"),
  upcoming("strength-base", "Strength base", UPPER_LOWER, 6, "2027-04-19"),
  upcoming("deload-1", "Deload week", FULL_BODY, 1, "2027-05-31"),
  upcoming("power-phase", "Power phase", PPL, 8, "2027-06-07"),
  upcoming("arm-focus", "Arm focus", BODY_PART, 4, "2027-08-02"),
  upcoming("deload-2", "Deload week", FULL_BODY, 1, "2027-08-30"),
  upcoming("spring-cut", "Spring cut", UPPER_LOWER, 10, "2027-09-06"),
  // Finished, newest first: a gap of a week or two before each later plan.
  finished("autumn-bulk", "Autumn bulk", PPL, 8, "2026-09-21", "2026-11-15"),
  finished("summer-cut", "Summer cut", UPPER_LOWER, 8, "2026-08-10", "2026-09-10", 5),
  finished("spring-strength", "Spring strength", UPPER_LOWER, 6, "2026-06-22", "2026-08-02"),
  finished("beach-prep", "Beach prep", BODY_PART, 6, "2026-05-25", "2026-06-11", 3),
  finished("winter-bulk-25", "Winter bulk", PPL, 12, "2026-02-23", "2026-05-17"),
  finished("fall-reset", "Fall reset", FULL_BODY, 4, "2026-01-19", "2026-02-15"),
  finished("knee-rehab", "Knee rehab", UPPER_LOWER, 6, "2025-12-29", "2026-01-08", 2),
  finished("starter", "Starter block", FULL_BODY, 6, "2025-08-25", "2025-10-05"),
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
  id: `session-${date}`,
  startedAt: new Date(`${date}T18:00`).getTime(),
  date,
  name,
  minutes,
  planId: "hypertrophy",
  planDay: { week, day },
  plan: "Hypertrophy block",
  exercises,
})
const NO_PLAN = { planId: null, planDay: null, plan: null }

// Every finished workout (History, last session, last time's sets).
export const SESSIONS: WorkoutLog[] = [
  { ...log("2026-11-16", "Pull", 2, 2, 52, pullSets(3)), ...NO_PLAN },
  { ...log("2026-11-17", "Legs", 2, 3, 64, legSets(3)), ...NO_PLAN },
  { ...log("2026-11-19", "Push", 2, 4, 57, pushSets(3)), ...NO_PLAN },
  { ...log("2026-11-23", "Push", 3, 1, 59, pushSets(3)), ...NO_PLAN },
  log("2026-12-08", "Pull", 2, 2, 57, pullSets(2)),
  log("2026-12-09", "Legs", 2, 3, 66, legSets(1)),
  log("2026-12-10", "Push", 2, 4, 63, pushSets(2)),
  log("2026-12-12", "Pull", 2, 5, 58, pullSets(1)),
  log("2026-12-14", "Push", 3, 1, 60, pushSets(1)),
  log("2026-12-15", "Pull", 3, 2, 58, pullSets(1)),
  log("2026-12-16", "Legs", 3, 3, 68, legSets()),
  // The one in the design: a note, an exercise added that day and one skipped.
  log("2026-12-17", "Push", 3, 4, 62, [
    ...pushSets().map((e) => (e.name === "Overhead press" ? { ...e, note: "Left shoulder a bit tight" } : e)),
    logged("Pull-up", "8@2 7@1", 0, { added: true }),
    logged("Cable crossover", "", 0, { skipped: true }),
  ]),
  log("2026-12-19", "Pull", 3, 5, 59, pullSets()),
  log("2026-12-21", "Push", 4, 1, 64, pushSets()),
]
