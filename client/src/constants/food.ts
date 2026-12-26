/** Which editor the food diary has open. */
export const FOOD_EDITOR = { GOALS: "goals", WATER: "water" } as const

export type FoodEditor = (typeof FOOD_EDITOR)[keyof typeof FOOD_EDITOR]

/** Shown when editing goals from an earlier day, whose own goals stay. */
export const PAST_DAY_GOALS_NOTE = "Goals apply from today. Days already logged keep theirs."
