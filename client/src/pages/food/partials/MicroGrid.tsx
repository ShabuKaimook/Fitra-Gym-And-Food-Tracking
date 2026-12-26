import { InfoGroup } from "@/components/InfoGroup"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { fmt } from "@/pages/food/log/food"
import type { TrackedMicro } from "../goals"

// From 100 up (mostly mg) a decimal is noise and doesn't fit.
const amount = (n: number) => (n >= 100 ? Math.round(n) : Number(fmt(n))).toLocaleString()

// Two micros a row, each with its own colour. One InfoGroup per row keeps the "|" between the pair.
export const MicroGrid = ({ micros }: { micros: TrackedMicro[] }) => (
  <div className="flex flex-col gap-3">
    {Array.from({ length: Math.ceil(micros.length / 2) }, (_, row) => (
      <InfoGroup key={row}>
        {micros.slice(row * 2, row * 2 + 2).map(({ key, label, unit, color, value, target }) => (
          <InfoItem
            key={key}
            label={label}
            color={color}
            dot
            value={amount(value)}
            unit={`/ ${target.toLocaleString()} ${unit}`}
            detail={`${amount(Math.max(0, target - value))} ${unit} left`}
            progress={{ value, max: target }}
          />
        ))}
        {/* Keeps a lone last micro at half width. */}
        {micros.length - row * 2 === 1 && <li aria-hidden />}
      </InfoGroup>
    ))}
  </div>
)
