import type { FoodEntry } from "@/services/FoodService/types/Food"

const entry = (id: string, foodId: string, name: string, amount: number, n: number[]): FoodEntry => ({
  id,
  date: "2026-12-26",
  meal: "breakfast",
  foodId,
  name,
  amount,
  unit: "g",
  calories: n[0],
  protein: n[1],
  carbs: n[2],
  fat: n[3],
})

export const SAMPLE_ENTRIES = [
  entry("demo-1", "steamed-rice", "Steamed rice", 150, [195, 4.1, 42, 0.5]),
  entry("demo-2", "khao-man-gai", "Khao man gai", 350, [640, 32, 70, 24]),
]
