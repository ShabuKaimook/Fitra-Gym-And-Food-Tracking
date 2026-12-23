import { TabBar, type TabItem } from "@/components/TabBar"
import { TabsContent } from "@/components/ui/tabs"
import { TwoToneCard } from "@/components/TwoToneCard"
import type { WorkoutLog } from "@/services/WorkoutService/types/Workout"
import { CircleDot, Table2 } from "lucide-react"
import { useState } from "react"
import { loadView, saveView, type HistoryView } from "../utils/savedView"
import { ExerciseCards } from "./ExerciseCards"
import { SummaryStats, SummaryTop } from "./WorkoutSummary"
import { WorkoutSets } from "./WorkoutSets"
import { WorkoutTable } from "./WorkoutTable"

const VIEWS: TabItem<HistoryView>[] = [
  {
    value: "table",
    label: (
      <>
        <Table2 aria-hidden />
        Table
      </>
    ),
  },
  {
    value: "sets",
    label: (
      <>
        <CircleDot aria-hidden />
        Sets
      </>
    ),
  },
]

// One finished workout: what it was, the day's totals, then every exercise with its sets, as a table or as
// rings (Table / Sets, remembered). Phone up to lg: a card per exercise. lg: everything in one card.
export const Workout = ({ workout }: { workout: WorkoutLog }) => {
  const [view, setView] = useState(loadView)
  const pick = (v: HistoryView) => {
    setView(v)
    saveView(v)
  }
  const tabs = { label: "Show sets as", items: VIEWS, value: view, onValueChange: pick }
  return (
    <>
      <div className="flex flex-col gap-3 lg:hidden">
        <TwoToneCard
          as="section"
          aria-label={workout.name}
          top={<SummaryTop workout={workout} />}
          bottom={<SummaryStats workout={workout} />}
        />
        <TabBar {...tabs} title="Exercises" className="gap-3">
          <TabsContent value={view} className="text-base">
            <ExerciseCards exercises={workout.exercises} view={view} />
          </TabsContent>
        </TabBar>
      </div>

      {/* The card's line is drawn inside it, under the orange, so the orange has no pale edge. */}
      <TwoToneCard
        as="section"
        aria-label={workout.name}
        className="border-0 inset-ring inset-ring-line max-lg:hidden"
        top={<SummaryTop workout={workout} />}
        bottomClassName="bg-transparent p-0"
        bottom={
          <>
            <div className="px-6 py-4">
              <SummaryStats workout={workout} />
            </div>
            <TabBar {...tabs} variant="underline" className="gap-0">
              <TabsContent value={view} className="px-6">
                {view === "table" ? (
                  <WorkoutTable exercises={workout.exercises} />
                ) : (
                  <WorkoutSets exercises={workout.exercises} />
                )}
              </TabsContent>
            </TabBar>
          </>
        }
      />
    </>
  )
}
