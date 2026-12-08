import { Card } from "@/components/Card"
import { DateField } from "@/components/DateField"
import { input } from "@/components/Form"
import { Stepper } from "@/components/Stepper"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { CalendarCheck } from "lucide-react"
import { useId, type ReactNode } from "react"
import type { DurationUnit, usePlanForm } from "../hooks/usePlanForm"

type Props = { form: ReturnType<typeof usePlanForm>; splits: Split[] }

const MAX = { weeks: 52, months: 12 }
const longDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", "")

// One setting: the label on the left and its control on the right at the control's own width (a settings
// list, so nothing stretches across a wide card). Phones stack the label above, full width.
export const SettingRow = ({
  label,
  labelId,
  htmlFor,
  children,
}: {
  label: string
  /** For a control named by aria-labelledby (Select, a stepper pair). */
  labelId?: string
  /** For an <input>: the label targets it. */
  htmlFor?: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-1.5 border-line-soft last:border-b-0 sm:min-h-15 sm:flex-row sm:items-center sm:gap-4 sm:border-b sm:py-2">
    <label id={labelId} htmlFor={htmlFor} className="text-sm font-bold text-ink-2 sm:flex-1 sm:text-ink">
      {label}
    </label>
    <div className="flex min-w-0 gap-2 sm:w-72 sm:flex-none">{children}</div>
  </div>
)

// Name, split, duration (stepper + weeks / months) and start date, then when it ends and how many sessions.
export const PlanDetailsCard = ({ form: f, splits }: Props) => {
  const nameId = useId()
  const splitLabel = useId()
  const durationLabel = useId()
  const startLabel = useId()
  return (
    <Card as="section" aria-labelledby="details-title" className="flex flex-col gap-4 p-5 sm:gap-0 lg:p-6">
      <h2 id="details-title" className="m-0 type-card-title font-extrabold sm:mb-2">
        Plan details
      </h2>
      <div className="flex flex-col gap-4 sm:gap-0">
        <SettingRow label="Plan name" htmlFor={nameId}>
          <input
            id={nameId}
            className={`${input} font-bold`}
            required
            // Spaces only would pass `required` but save an empty name.
            pattern=".*\S.*"
            maxLength={60}
            placeholder="Strength block"
            value={f.name}
            onChange={(e) => f.setName(e.target.value)}
          />
        </SettingRow>

        <SettingRow label="Based on split" labelId={splitLabel}>
          <Select value={f.splitId} onValueChange={f.chooseSplit}>
            <SelectTrigger aria-labelledby={splitLabel}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" sideOffset={6} className="max-h-80">
              {splits.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Duration" labelId={durationLabel}>
          <Stepper
            label={`Duration in ${f.unit}`}
            value={f.count}
            onChange={f.setCount}
            min={1}
            max={MAX[f.unit]}
            className="min-w-28 flex-1"
          />
          <Select
            value={f.unit}
            onValueChange={(u: DurationUnit) => {
              f.setUnit(u)
              f.setCount(Math.min(f.count, MAX[u]))
            }}
          >
            <SelectTrigger aria-labelledby={durationLabel} aria-label="Unit" className="w-32 flex-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" sideOffset={6}>
              <SelectItem value="weeks">Weeks</SelectItem>
              <SelectItem value="months">Months</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Start date" labelId={startLabel}>
          <DateField aria-label="Start date" value={f.startDate} onChange={f.setStartDate} />
        </SettingRow>
      </div>

      <p className="m-0 flex items-center gap-1.5 text-xs text-ink-2 tabular-nums sm:pt-3" aria-live="polite">
        <CalendarCheck size={14} aria-hidden className="text-ink-3" />
        Ends {longDate(f.end)}
        <span aria-hidden>·</span>
        {f.sessions} sessions
      </p>
    </Card>
  )
}
