import { Card } from "@/components/Card"
import { DateField } from "@/components/DateField"
import { Field, input } from "@/components/Form"
import { Stepper } from "@/components/Stepper"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Split } from "@/services/WorkoutService/types/Workout"
import { CalendarCheck } from "lucide-react"
import { useId } from "react"
import type { DurationUnit, usePlanForm } from "../hooks/usePlanForm"

type Props = { form: ReturnType<typeof usePlanForm>; splits: Split[] }

const MAX = { weeks: 52, months: 12 }
const longDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", "")

// Name, split, duration (stepper + weeks / months) and start date, with when it ends and how many sessions.
export const PlanDetailsCard = ({ form: f, splits }: Props) => {
  const splitLabel = useId()
  const durationLabel = useId()
  return (
    <Card as="section" aria-labelledby="details-title" className="grid gap-5 p-5 lg:grid-cols-2 lg:gap-x-6 lg:p-6">
      <h2 id="details-title" className="m-0 type-card-title font-extrabold lg:col-span-2">
        Plan details
      </h2>
      <Field label="Plan name">
        <input
          className={`${input} font-bold`}
          required
          // Spaces only would pass `required` but save an empty name.
          pattern=".*\S.*"
          maxLength={60}
          placeholder="Strength block"
          value={f.name}
          onChange={(e) => f.setName(e.target.value)}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span id={splitLabel} className="text-sm font-bold text-ink-2">
          Based on split
        </span>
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
      </div>

      <div className="flex flex-col gap-1.5">
        <span id={durationLabel} className="text-sm font-bold text-ink-2">
          Duration
        </span>
        <div className="flex gap-3">
          <Stepper
            label={`Duration in ${f.unit}`}
            value={f.count}
            onChange={f.setCount}
            min={1}
            max={MAX[f.unit]}
            className="flex-1"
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
        </div>
      </div>

      <Field label="Start date">
        <DateField value={f.startDate} onChange={f.setStartDate} />
      </Field>

      <p className="m-0 flex items-center gap-1.5 text-xs text-ink-2 tabular-nums lg:col-span-2" aria-live="polite">
        <CalendarCheck size={14} aria-hidden className="text-ink-3" />
        Ends {longDate(f.end)}
        <span aria-hidden>·</span>
        {f.sessions} sessions
      </p>
    </Card>
  )
}
