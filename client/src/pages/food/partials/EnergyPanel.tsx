import { InfoGroup } from "@/components/InfoGroup"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { ProgressRing } from "@/components/ProgressRing"
import { MACROS } from "@/constants/nutrients"
import type { Macros } from "@/hooks/queries/useMacros"
import { PanelHeader } from "./PanelHeader"

type Props = {
  /** null = nothing logged that day. */
  eaten: number | null
  macros: Macros | null
  /** null = no goal. */
  targets: { calories: number | null; protein: number | null; carbs: number | null; fat: number | null }
  onEdit: () => void
}

const stat = (label: string, value: number | null) => (
  <div className="flex items-baseline justify-between gap-2 py-2">
    <span className="text-sm font-bold text-ink-2">{label}</span>
    <span className="text-xl font-extrabold tracking-tight tabular-nums">{value?.toLocaleString() ?? "–"}</span>
  </div>
)

// Calories left in a ring, goal and eaten beside it, then the three macros.
export const EnergyPanel = ({ eaten, macros, targets, onEdit }: Props) => {
  const goal = targets.calories
  const left = eaten !== null && goal ? Math.max(0, goal - eaten) : null
  return (
    <>
      <PanelHeader title="Calories and macros" onEdit={onEdit} />
      <div className="flex items-center gap-5">
        <ProgressRing
          className="size-33 flex-none"
          value={eaten ?? 0}
          max={goal ?? 0}
          color="var(--color-primary)"
          trackColor="var(--color-line)"
          label={eaten === null ? "No calories logged" : `${eaten.toLocaleString()} kcal eaten`}
        >
          <span className="grid justify-items-center px-3 text-center">
            {eaten === null ? (
              <span className="text-xs text-ink-2 italic">Nothing logged</span>
            ) : (
              <>
                <span className="text-3xl leading-none font-extrabold tracking-tight tabular-nums">
                  {(left ?? eaten).toLocaleString()}
                </span>
                <span className="text-xs font-bold text-ink-2">{left === null ? "kcal" : "kcal left"}</span>
              </>
            )}
          </span>
        </ProgressRing>
        <div className="min-w-0 flex-1 divide-y divide-line">
          {stat("Goal", goal)}
          {stat("Eaten", eaten)}
        </div>
      </div>
      <div className="border-t border-line pt-3.5">
        <InfoGroup label="Macros">
          {MACROS.map(({ key, label, color }) => {
            // Whole grams: a decimal doesn't fit three across on a phone.
            const grams = macros ? Math.round(macros[key].grams) : undefined
            const target = targets[key]
            return (
              <InfoItem
                key={key}
                label={label}
                value={grams === undefined ? "–" : String(grams)}
                unit={target ? `/ ${target}` : "g"}
                detail={grams !== undefined && target ? `${Math.max(0, target - grams)} g left` : undefined}
                progress={grams !== undefined && target ? { value: grams, max: target } : undefined}
                color={color}
              />
            )
          })}
        </InfoGroup>
      </div>
    </>
  )
}
