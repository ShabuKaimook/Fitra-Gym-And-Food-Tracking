import { Card } from "@/components/Card"
import { capAtMax, numbersOnly } from "@/utils/numbersOnly"
import { cn } from "cn"
import type { InputHTMLAttributes, ReactNode } from "react"

type Props = {
  icon: ReactNode
  label: string
  unit: string
  /** Extra control on the right, e.g. "Sync with macros". */
  action?: ReactNode
  className?: string
} & InputHTMLAttributes<HTMLInputElement>

// A card that is one number input: icon + label, then a big value and its unit. The whole card
// shows focus (a ring that fades in) and errors (red border), so the input itself has no outline.
export const NutrientCard = ({ icon, label, unit, action, className, ...inputProps }: Props) => (
  <Card
    className={cn(
      "flex min-w-0 items-start gap-2 ring-2 ring-transparent transition-shadow duration-300 ease-out focus-within:ring-primary has-user-invalid:border-danger",
      // From lg only the value is boxed, like the micronutrient inputs.
      "lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:focus-within:ring-0",
      className,
    )}
  >
    <label className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex items-center gap-1.5 type-card-title font-bold text-ink-2">
        {icon}
        {label}
      </span>
      <span className="flex min-w-0 items-baseline gap-1 lg:h-12 lg:items-center lg:rounded-xl lg:border lg:border-line lg:bg-surface-2 lg:px-2.5 lg:ring-2 lg:ring-transparent lg:transition-shadow lg:focus-within:ring-primary lg:has-user-invalid:border-danger">
        <input
          type="number"
          step="any"
          min={0}
          placeholder="–"
          onBeforeInput={numbersOnly}
          {...inputProps}
          onChange={capAtMax(inputProps.onChange)}
          className="field-sizing-content max-w-full min-w-[2ch] bg-transparent text-lg font-bold tabular-nums placeholder:text-ink-3 focus-visible:outline-none lg:field-sizing-fixed lg:w-0 lg:flex-1 lg:text-xl lg:font-extrabold"
        />
        <span className="text-sm font-medium text-ink-2">{unit}</span>
      </span>
    </label>
    {action}
  </Card>
)
