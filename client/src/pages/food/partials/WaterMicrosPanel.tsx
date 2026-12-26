import { Button } from "@/components/Button"
import { DrawerDialog } from "@/components/DrawerDialog"
import { IconButton } from "@/components/IconButton"
import { ProgressRing } from "@/components/ProgressRing"
import { ChevronRight, Plus, SquarePen } from "lucide-react"
import { useState } from "react"
import { MICROS_ON_CARD, type TrackedMicro } from "../goals"
import { MicroGrid } from "./MicroGrid"
import { PanelHeader } from "./PanelHeader"

type Props = {
  /** null = not recorded. */
  liters: number | null
  waterTarget: number
  micros: TrackedMicro[]
  onEditWater: () => void
  onEditGoals: () => void
}

// Water as a donut, then up to four micros that have a goal.
export const WaterMicrosPanel = ({ liters, waterTarget, micros, onEditWater, onEditGoals }: Props) => {
  const [all, setAll] = useState(false)
  return (
    <>
      <PanelHeader title="Water and micros" onEdit={onEditGoals} />
      <div className="flex items-center gap-5">
        <ProgressRing
          className="size-32 flex-none"
          value={liters ?? 0}
          max={waterTarget}
          color="var(--color-water)"
          trackColor={liters === null ? "var(--color-line)" : "var(--color-water-tint)"}
          label={liters === null ? "Water not recorded" : `${liters} of ${waterTarget} litres of water`}
        >
          <span className="grid justify-items-center text-center">
            {liters === null ? (
              <span className="text-xs text-ink-2 italic">Not recorded</span>
            ) : (
              <span className="text-2xl leading-none font-extrabold tracking-tight tabular-nums">
                {liters.toFixed(1)} L
              </span>
            )}
            <span className="text-xs font-bold text-ink-2">of {waterTarget} L</span>
          </span>
        </ProgressRing>
        <div className="min-w-0 flex-1 divide-y divide-line">
          <div className="flex items-center justify-between pb-1">
            <span className="text-sm font-extrabold text-water-ink">Water</span>
            <IconButton label="Edit water" tone="muted" className="-mr-2" onClick={onEditWater}>
              <SquarePen size={16} aria-hidden />
            </IconButton>
          </div>
          <div className="flex items-baseline justify-between gap-2 pt-2">
            <span className="text-sm font-bold text-ink-2">Left</span>
            <span className="text-xl font-extrabold tracking-tight tabular-nums">
              {Math.max(0, waterTarget - (liters ?? 0)).toFixed(1)} L
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-3.5">
        {micros.length === 0 ? (
          <div className="flex flex-col items-center gap-2.5 py-3">
            <p className="m-0 text-sm font-bold text-ink-2">No micro goals yet</p>
            <Button size="sm" onClick={onEditGoals}>
              <Plus size={14} aria-hidden />
              Set micro goals
            </Button>
          </div>
        ) : (
          <MicroGrid micros={micros.slice(0, MICROS_ON_CARD)} />
        )}
        {micros.length > MICROS_ON_CARD && (
          <Button variant="ghost" size="sm" className="self-center" onClick={() => setAll(true)}>
            See more
            <ChevronRight size={14} aria-hidden />
          </Button>
        )}
      </div>

      {all && (
        <DrawerDialog title="Micronutrients" onClose={() => setAll(false)}>
          {() => (
            <div data-scroll-area className="max-h-[60dvh] overflow-y-auto overscroll-contain">
              <MicroGrid micros={micros} />
            </div>
          )}
        </DrawerDialog>
      )}
    </>
  )
}
