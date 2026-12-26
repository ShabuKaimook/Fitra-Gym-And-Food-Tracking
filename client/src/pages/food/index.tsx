import { Button } from "@/components/Button"
import { FormDialog } from "@/components/FormDialog"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/Skeleton"
import { WeekStrip } from "@/components/WeekStrip"
import { FOOD_EDITOR, PAST_DAY_GOALS_NOTE, type FoodEditor } from "@/constants/food"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useCalories } from "@/hooks/queries/useCalories"
import { useRemoveEntry, useRestoreEntry, useUpdateEntry } from "@/hooks/queries/useEntryActions"
import { useFoodEntries } from "@/hooks/queries/useFoodEntries"
import { useGoals, useSetGoals } from "@/hooks/queries/useGoals"
import { useMacros } from "@/hooks/queries/useMacros"
import { useMeals } from "@/hooks/queries/useMeals"
import { useMicronutrients } from "@/hooks/queries/useMicronutrients"
import { useSetWater, useWater } from "@/hooks/queries/useWater"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import type { FoodEntry } from "@/services/FoodService/types/Food"
import { toDateKey } from "@/utils/date"
import { useState } from "react"
import { toast } from "react-toastify"
import { targetFor, trackedMicros } from "./goals"
import { EnergyPanel } from "./partials/EnergyPanel"
import { EntrySheet } from "./partials/EntrySheet"
import { GoalsDialog } from "./partials/GoalsDialog"
import { MealCard } from "./partials/MealCard"
import { SummaryCarousel } from "./partials/SummaryCarousel"
import { WaterMicrosPanel } from "./partials/WaterMicrosPanel"

// Food diary (wireframe 1i): the day's totals against the goals, then what was eaten at each meal.
const FoodPage = () => {
  const { date, today, isToday, select } = useSelectedDate()
  const goals = useGoals()
  const calories = useCalories(date)
  const macros = useMacros(date)
  const micros = useMicronutrients(date)
  const water = useWater(date)
  const meals = useMeals()
  const entries = useFoodEntries(date)
  const setGoals = useSetGoals()
  const setWater = useSetWater(date)
  const removeEntry = useRemoveEntry()
  const restoreEntry = useRestoreEntry()
  const updateEntry = useUpdateEntry()
  const [opened, setOpened] = useState<FoodEntry | null>(null)
  const [editing, setEditing] = useState<FoodEditor | null>(null)

  const g = goals.data
  const loading = !g || calories.isPending || macros.isPending || micros.isPending || water.isPending
  const day = calories.data?.total
  const mac = macros.data ?? null
  const waterTarget = water.data?.target ?? g?.waterLiters ?? 0

  const drunkMl = Math.round((water.data?.liters ?? 0) * 1000)

  const notSaved = (e: unknown) => {
    toast.error("Not saved, try again")
    throw e
  }
  const deleteEntry = async (entry: FoodEntry) => {
    try {
      const removed = await removeEntry.mutateAsync(entry.id)
      toast(
        ({ closeToast }) => (
          <span className="flex w-full items-center justify-between gap-3">
            {entry.name} removed
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                closeToast()
                restoreEntry.mutate(removed, { onError: () => toast.error("Not restored, try again") })
              }}
            >
              Undo
            </Button>
          </span>
        ),
        // Longer than the app's default: there has to be time to reach Undo.
        { autoClose: 5000, icon: false },
      )
    } catch {
      toast.error("Not removed, try again")
    }
  }
  const addUrl = (meal: string) =>
    `${ROUTE_PATHS.FOOD_LOG}?${new URLSearchParams({ meal, ...(!isToday && { date: toDateKey(date) }) })}`

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
      <PageHeader title="Food" pcTitle="Food diary">
        <span className="text-sm font-bold text-ink-2 max-md:hidden">
          {date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
        </span>
      </PageHeader>

      <WeekStrip date={date} today={today} onSelect={select} />

      {loading ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : (
        <SummaryCarousel
          pages={[
            {
              label: "Calories and macros",
              content: (
                <EnergyPanel
                  eaten={day?.eaten ?? null}
                  macros={mac}
                  targets={{
                    calories: targetFor(day?.target, g.calories),
                    protein: targetFor(mac?.protein.target, g.protein),
                    carbs: targetFor(mac?.carbs.target, g.carbs),
                    fat: targetFor(mac?.fat.target, g.fat),
                  }}
                  onEdit={() => setEditing(FOOD_EDITOR.GOALS)}
                />
              ),
            },
            {
              label: "Water and micros",
              content: (
                <WaterMicrosPanel
                  liters={water.data?.liters ?? null}
                  waterTarget={waterTarget}
                  micros={trackedMicros(g, micros.data ?? [])}
                  onEditWater={() => setEditing(FOOD_EDITOR.WATER)}
                  onEditGoals={() => setEditing(FOOD_EDITOR.GOALS)}
                />
              ),
            },
          ]}
        />
      )}

      {!meals.data || entries.isPending ? (
        <Skeleton className="h-40 rounded-3xl" />
      ) : (
        meals.data.map((m) => (
          <MealCard
            key={m.id}
            label={m.label}
            entries={(entries.data ?? []).filter((e) => e.meal === m.id)}
            addUrl={addUrl(m.id)}
            onDelete={deleteEntry}
            onOpen={setOpened}
          />
        ))
      )}

      {opened && (
        <EntrySheet
          key={opened.id}
          entry={opened}
          mealLabel={meals.data?.find((m) => m.id === opened.meal)?.label ?? opened.meal}
          saving={updateEntry.isPending}
          onSave={(changes) => updateEntry.mutateAsync(changes).catch(notSaved)}
          onRemove={() => deleteEntry(opened)}
          onClose={() => setOpened(null)}
        />
      )}
      {editing === FOOD_EDITOR.GOALS && g && (
        <GoalsDialog
          goals={g}
          note={isToday ? undefined : PAST_DAY_GOALS_NOTE}
          saving={setGoals.isPending}
          onSave={(next) => setGoals.mutateAsync(next).catch(notSaved)}
          onClose={() => setEditing(null)}
        />
      )}
      {editing === FOOD_EDITOR.WATER && g && (
        <FormDialog
          title="Edit water"
          subtitle={isToday ? undefined : PAST_DAY_GOALS_NOTE}
          rows={[
            [{ name: "drunk", label: isToday ? "Drunk today" : "Drunk", unit: "ml", max: 10000 }],
            [{ name: "goal", label: "Daily goal", unit: "ml", min: 100, max: 10000 }],
          ]}
          initial={{ drunk: String(drunkMl), goal: String(g.waterLiters * 1000) }}
          saving={setWater.isPending || setGoals.isPending}
          onSave={async ({ drunk, goal }) => {
            try {
              // Each only when changed: a goal edit must not record 0 ml, nor an amount edit touch goals.
              if (drunk !== drunkMl) await setWater.mutateAsync(drunk / 1000)
              if (goal !== g.waterLiters * 1000) await setGoals.mutateAsync({ ...g, waterLiters: goal / 1000 })
              setEditing(null)
            } catch {
              toast.error("Water not saved, try again")
            }
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

export default FoodPage
