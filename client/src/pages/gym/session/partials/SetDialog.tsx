import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { Field, input } from "@/components/Form"
import { MAX_RIR } from "@/constants/exercise"
import { useInlineValidation } from "@/hooks/useInlineValidation"
import { capAtMax, numbersOnly } from "@/utils/numbersOnly"
import { cn } from "cn"
import { Trash2 } from "lucide-react"
import { useState, type ComponentProps } from "react"

/** rir "" = left out. */
type Numbers = { weight: string; reps: string; rir: string }

type Props = {
  /** 1-based, as shown. */
  n: number
  /** Last session's numbers for this set, e.g. "57.5 kg × 8, 2 RIR"; none the first time. */
  last?: string
  /** What the fields start with: the logged numbers, else last session's (never its RIR: that's about today). */
  initial: Numbers
  /** null = it records no weight, so only reps and RIR are asked. */
  unit: string | null
  /** Already logged: this corrects it. */
  done: boolean
  onLog: (numbers: Numbers) => void
  /** Left out for an exercise's only set. */
  onRemove?: () => void
  onClose: () => void
}

type NumberInputProps = Omit<ComponentProps<"input">, "onChange"> & { unit: string; onValue: (value: string) => void }

// Number field with its unit inside, at the right. Three share a phone's width, so a short unit leaves more
// room for the number.
const NumberInput = ({ unit, onValue, ...props }: NumberInputProps) => (
  <span className="relative flex-1">
    <input
      {...props}
      type="number"
      onBeforeInput={numbersOnly}
      onChange={capAtMax((e) => onValue(e.target.value))}
      // The numbers are usually changed, not added to: typing replaces them.
      onFocus={(e) => e.target.select()}
      className={cn(input, "h-13 text-xl font-extrabold", unit.length > 2 ? "pr-12" : "pr-8")}
    />
    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-2">{unit}</span>
  </span>
)

// One set's weight, reps and RIR, which can be left out (the pencil in ExerciseCard). Log set saves them and marks the set done. Mount
// only while open.
export const SetDialog = ({ n, last, initial, unit, done, onLog, onRemove, onClose }: Props) => {
  const [weight, setWeight] = useState(initial.weight)
  const [reps, setReps] = useState(initial.reps)
  const [rir, setRir] = useState(initial.rir)
  const { attach, message, clear } = useInlineValidation()
  return (
    <Dialog title={`Set ${n}`} subtitle={last ? `Last session ${last}` : "First time doing this set"} onClose={onClose}>
      {(close) => (
        <form
          ref={attach}
          className="flex flex-col gap-4"
          onInput={clear}
          onSubmit={(e) => {
            e.preventDefault()
            onLog({ weight: unit ? weight : "", reps, rir })
            close()
          }}
        >
          {/* Weight gets the most room: it's the longest number ("102.5"). */}
          <div className={cn("grid gap-2 *:min-w-0 sm:gap-3", unit ? "grid-cols-[5fr_4fr_4fr]" : "grid-cols-2")}>
            {unit && (
              <Field label="Weight">
                <NumberInput
                  unit={unit}
                  required
                  inputMode="decimal"
                  min={0}
                  max={1000}
                  step="any"
                  value={weight}
                  onValue={setWeight}
                />
              </Field>
            )}
            <Field label="Reps">
              <NumberInput unit="reps" required inputMode="numeric" min={1} max={999} value={reps} onValue={setReps} />
            </Field>
            <Field label="RIR">
              <NumberInput
                unit="RIR"
                aria-label="RIR, reps you had left, optional"
                placeholder="–"
                inputMode="numeric"
                min={0}
                max={MAX_RIR}
                value={rir}
                onValue={setRir}
              />
            </Field>
          </div>

          {message && (
            <p role="alert" className="m-0 text-sm font-bold text-danger">
              {message}
            </p>
          )}

          {onRemove && (
            <Button
              variant="ghost"
              className="-ml-2 self-start px-2 text-ink-2 hover:bg-surface-2"
              onClick={() => {
                onRemove()
                close()
              }}
            >
              <Trash2 size={18} aria-hidden />
              Remove set
            </Button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">{done ? "Save set" : "Log set"}</Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
