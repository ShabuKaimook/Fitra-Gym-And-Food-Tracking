import { cn } from "cn"
import type { ReactNode } from "react"
import { ToggleChip } from "../index"
import { TOGGLE_GROUP_MODE } from "./const/ToggleChipGroupMode"

type Option<T extends string> = {
  value: T
  label: ReactNode
  /** Extra classes on this chip. */
  className?: string
  /** Runs when this chip is clicked, with whether it just turned on. Runs after the group's onChange. */
  onSelect?: (selected: boolean) => void
}

/** Second argument of onChange: which chip was clicked and whether it turned on. */
export type ChangeInfo<T extends string> = { changed: T; selected: boolean }

type Base<T extends string> = {
  /** Accessible name of the group. */
  label: string
  options: readonly Option<T>[]
  size?: "sm" | "md"
  /** Wrap onto several lines instead of one row. */
  wrap?: boolean
  className?: string
  /** Rendered after the chips, inside the group (e.g. a "+ More" button). */
  trailing?: ReactNode
}

type Single<T extends string> = Base<T> & {
  /** Exactly one chip is on (radio-like). */
  mode: typeof TOGGLE_GROUP_MODE.single
  value: T
  onChange?: (value: T, info: ChangeInfo<T>) => void
}

type Multi<T extends string> = Base<T> & {
  /** Any number of chips are on, up to `max` (no limit when omitted). */
  mode: typeof TOGGLE_GROUP_MODE.multi
  value: readonly T[]
  onChange?: (value: T[], info: ChangeInfo<T>) => void
  /** At most this many on; once reached, the other chips are disabled. */
  max?: number
}

type Props<T extends string> = Single<T> | Multi<T>

// A row of ToggleChips with the selection rule built in:
//   mode="single"           one on, clicking it again keeps it (like All / Recent)
//   mode="multi"            any number on
//   mode="multi" max={n}    up to n on, the rest disabled until one is turned off
export const ToggleChipGroup = <T extends string>(props: Props<T>) => {
  const { label, options, size, wrap, className, trailing } = props
  const full = props.mode === TOGGLE_GROUP_MODE.multi && props.max !== undefined && props.value.length >= props.max

  const isOn = (v: T) => (props.mode === TOGGLE_GROUP_MODE.single ? props.value === v : props.value.includes(v))
  const toggle = (o: Option<T>) => {
    const v = o.value
    if (props.mode === TOGGLE_GROUP_MODE.single) {
      props.onChange?.(v, { changed: v, selected: true })
      o.onSelect?.(true)
      return
    }
    const selected = !props.value.includes(v)
    props.onChange?.(selected ? [...props.value, v] : props.value.filter((x) => x !== v), { changed: v, selected })
    o.onSelect?.(selected)
  }

  return (
    <div className={cn("flex gap-1.5", wrap && "flex-wrap", className)} role="group" aria-label={label}>
      {options.map((o) => (
        <ToggleChip
          key={o.value}
          size={size}
          className={o.className}
          on={isOn(o.value)}
          disabled={full && !isOn(o.value)}
          onClick={() => toggle(o)}
        >
          {o.label}
        </ToggleChip>
      ))}
      {trailing}
    </div>
  )
}
