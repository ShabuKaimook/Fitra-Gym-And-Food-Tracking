import { Card } from "@/components/Card"
import { trackedMicros } from "@/pages/food/goals"
import { EnergyPanel } from "@/pages/food/partials/EnergyPanel"
import { SummaryCarousel } from "@/pages/food/partials/SummaryCarousel"
import { WaterMicrosPanel } from "@/pages/food/partials/WaterMicrosPanel"
import { GOALS } from "@/services/mockData"
import type { ReactNode } from "react"
import { Caption } from "../../design-system/partials/Section"
import { Block } from "./Block"

const noop = () => {}
const macro = (grams: number, target: number) => ({ grams, target })
const macros = { protein: macro(82, 150), carbs: macro(203, 250), fat: macro(59, 75) }
const eatenMicros = [
  { name: "Fiber", unit: "g", value: 9.7, target: 30 },
  { name: "Sugar", unit: "g", value: 42, target: 50 },
  { name: "Sodium", unit: "mg", value: 3119, target: 2300 },
]
// Six goals, so "See more" shows.
const micros = trackedMicros({ ...GOALS, micros: { ...GOALS.micros, calcium: 1000, iron: 18 } }, eatenMicros)

const energy = <EnergyPanel eaten={1681} macros={macros} targets={GOALS} onEdit={noop} />
const water = <WaterMicrosPanel liters={1.8} waterTarget={2.5} micros={micros} onEditWater={noop} onEditGoals={noop} />

const State = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <Caption>{name}</Caption>
    <Card className="flex flex-col gap-3.5">{children}</Card>
  </div>
)

export const SummaryDemo = () => (
  <>
    <Block name="SummaryCarousel (swipe on a phone)" from="pages/food/partials/SummaryCarousel">
      <SummaryCarousel
        pages={[
          { label: "Calories and macros", content: energy },
          { label: "Water and micros", content: water },
        ]}
      />
    </Block>
    <Block name="EnergyPanel states" from="pages/food/partials/EnergyPanel">
      <State name="Nothing logged">
        <EnergyPanel eaten={null} macros={null} targets={GOALS} onEdit={noop} />
      </State>
      <State name="No goals">
        <EnergyPanel
          eaten={1681}
          macros={macros}
          targets={{ calories: null, protein: null, carbs: null, fat: null }}
          onEdit={noop}
        />
      </State>
    </Block>
    <Block name="WaterMicrosPanel states" from="pages/food/partials/WaterMicrosPanel">
      <State name="Water not recorded, no micro goals">
        <WaterMicrosPanel liters={null} waterTarget={2.5} micros={[]} onEditWater={noop} onEditGoals={noop} />
      </State>
    </Block>
  </>
)
