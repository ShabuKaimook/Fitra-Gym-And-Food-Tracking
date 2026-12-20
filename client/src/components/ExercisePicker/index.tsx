import { Checkbox } from "@/components/Checkbox"
import { Badge } from "@/components/Badge"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { ListItem } from "@/components/ListItem"
import { Card } from "@/components/Card"
import { ToggleChipGroup } from "@/components/ToggleChip/ToggleChipGroup"
import { Button } from "@/components/Button"
import { SearchInput } from "@/components/SearchInput"
import { useExerciseOptions } from "@/hooks/queries/useGym"
import type { Equipment, Exercise, Muscle } from "@/services/WorkoutService/types/Workout"
import { Plus, Star } from "lucide-react"
import { useState, type ReactNode } from "react"

type Props = {
  /** "Mon, Upper" */
  target: string
  exercises: Exercise[] | undefined
  /** Already in the day: tagged "In day" and can't be picked again. */
  inDay: string[]
  onAdd: (ids: string[]) => void
  /** Opens the new exercise form (1n). Without it there's no + Custom button. */
  onCustom?: () => void
  /** Mobile sheet: the close button. */
  header?: ReactNode
}

const FAVOURITES = "favourites"

// Search and filter the library, tick exercises, add them to one day (1f). Muscles or equipment:
// any ticked chip in a row matches; the rows and Favourites narrow each other.
export const ExercisePicker = ({ target, exercises = [], inDay, onAdd, onCustom, header }: Props) => {
  const { data: options } = useExerciseOptions()
  const [query, setQuery] = useState("")
  const [favourites, setFavourites] = useState(false)
  const [muscles, setMuscles] = useState<Muscle[]>([])
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [picked, setPicked] = useState<string[]>([])

  const q = query.trim().toLowerCase()
  const shown = exercises.filter(
    (e) =>
      (!q || e.name.toLowerCase().includes(q)) &&
      (!favourites || e.favourite) &&
      (muscles.length === 0 || muscles.includes(e.muscle)) &&
      (equipment.length === 0 || equipment.includes(e.equipment)),
  )
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])
  const add = () => {
    onAdd(picked)
    setPicked([])
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      {/* Close (on phones), title and Custom on one centred line. */}
      <div className="flex items-center gap-2">
        {header}
        <div className="min-w-0 flex-1">
          <h2 className="m-0 truncate type-card-title font-extrabold">Add to {target}</h2>
        </div>
        {onCustom && (
          <Button variant="soft" size="sm" onClick={onCustom}>
            <Plus size={14} aria-hidden />
            Custom
          </Button>
        )}
      </div>

      <SearchInput label="Search exercises" value={query} onChange={setQuery} />

      {/* The chip rails scroll sideways: data-scroll-area keeps that working while a sheet locks the page. */}
      {/* Favourites sits in the muscle row but is its own filter: each chip updates its own state. */}
      <div data-scroll-area className="[scrollbar-width:none] overflow-x-auto overscroll-contain">
        <ToggleChipGroup
          mode="multi"
          label="Muscle"
          value={favourites ? [FAVOURITES, ...muscles] : muscles}
          options={[
            {
              value: FAVOURITES,
              label: (
                <>
                  <Star size={13} aria-hidden />
                  Favourites
                </>
              ),
              onSelect: setFavourites,
            },
            ...(options?.muscles ?? []).map((m) => ({
              value: m,
              label: m,
              onSelect: () => setMuscles((ms) => toggle(ms, m)),
            })),
          ]}
        />
      </div>
      <div data-scroll-area className="[scrollbar-width:none] overflow-x-auto overscroll-contain">
        <ToggleChipGroup
          mode="multi"
          label="Equipment"
          value={equipment}
          onChange={setEquipment}
          options={(options?.equipment ?? []).map((e) => ({ value: e, label: e }))}
        />
      </div>

      {/* data-scroll-area: the one place that scrolls while the mobile sheet locks the page. */}
      <Card
        as="ul"
        data-scroll-area
        className="m-0 min-h-0 flex-1 list-none overflow-y-auto overscroll-contain px-3.5 py-1"
      >
        {shown.length === 0 && <li className="py-4 text-center text-xs text-ink-2">No exercises match</li>}
        {shown.map((e) => {
          const already = inDay.includes(e.id)
          return (
            <li key={e.id} className="border-b border-line-soft last:border-b-0">
              <ListItem
                as="label"
                start={<ExerciseThumb src={e.photo} />}
                title={e.name}
                subtitle={`${e.muscle}, ${e.equipment.toLowerCase()}`}
                className={already ? "opacity-60" : "cursor-pointer"}
                badge={already && <Badge>In day</Badge>}
                end={
                  <Checkbox
                    disabled={already}
                    checked={already || picked.includes(e.id)}
                    onChange={() => setPicked((p) => toggle(p, e.id))}
                  />
                }
              />
            </li>
          )
        })}
      </Card>

      <div className="flex items-center gap-3">
        <span className="text-xs text-ink-2 tabular-nums" aria-live="polite">
          {picked.length} selected
        </span>
        <Button disabled={picked.length === 0} onClick={add} className="ml-auto">
          Add {picked.length || ""} to {target.split(",")[0]}
        </Button>
      </div>
    </div>
  )
}
