import { Checkbox } from "@/components/Checkbox"
import { DateField } from "@/components/DateField"
import { Stepper } from "@/components/Stepper"
import { cn } from "cn"
import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { Dialog } from "@/components/Dialog"
import { ExerciseThumb } from "@/components/ExerciseThumb"
import { Field, input } from "@/components/Form"
import { IconButton } from "@/components/IconButton"
import { InfoGroup } from "@/components/InfoGroup"
import { InfoItem } from "@/components/InfoGroup/InfoItem"
import { ListItem } from "@/components/ListItem"
import { NotFound } from "@/components/NotFound"
import { PaginatedCard } from "@/components/PaginatedCard"
import { paginate, usePagination } from "@/hooks/usePagination"
import { ProgressBar } from "@/components/ProgressBar"
import { ProgressRing } from "@/components/ProgressRing"
import { SearchInput } from "@/components/SearchInput"
import { Sheet } from "@/components/Sheet"
import { Skeleton } from "@/components/Skeleton"
import { Spinner } from "@/components/Spinner"
import { ToggleChipGroup } from "@/components/ToggleChip/ToggleChipGroup"
import {
  Bike,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Footprints,
  LayoutList,
  Moon,
  Plus,
  SquarePen,
  Star,
  X,
} from "lucide-react"
import { useState } from "react"
import { Caption, Demo, Section } from "./Section"
import { FormKit } from "./FormKit"
import { SwipeDemo } from "./SwipeDemo"

const Row = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
)
const Item = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col items-start gap-1.5">
    {children}
    <Caption>{label}</Caption>
  </div>
)

const Buttons = () => (
  <Section title="Buttons" id="ds-buttons">
    <Demo name="Button" from="@/components/Button">
      {(["primary", "outline", "soft", "ghost"] as const).map((variant) => (
        <Row key={variant}>
          <span className="w-16 text-sm font-bold text-ink-2">{variant}</span>
          <Item label="Default">
            <Button variant={variant}>Save</Button>
          </Item>
          <Item label="With icon">
            <Button variant={variant}>
              <Plus size={15} aria-hidden />
              Add food
            </Button>
          </Item>
          <Item label="Disabled">
            <Button variant={variant} disabled>
              Save
            </Button>
          </Item>
          <Item label="Loading">
            <Button variant={variant} loading>
              Saving
            </Button>
          </Item>
        </Row>
      ))}
    </Demo>
    <Demo name="Sizes" from='size="sm" | "md" | "lg"'>
      <Row>
        <Item label="sm 36">
          <Button size="sm">Save note</Button>
        </Item>
        <Item label="md 44 (default)">
          <Button>Save</Button>
        </Item>
        <Item label="lg 52 (phone) / 44">
          <Button size="lg" className="px-10">
            Save
          </Button>
        </Item>
      </Row>
    </Demo>
    <Demo name="Loading spinner" from='spinner="label" | "only" | "none"'>
      <Row>
        <Item label="label (default)">
          <Button loading>Saving</Button>
        </Item>
        <Item label="only">
          <Button variant="soft" loading spinner="only">
            +250 ml
          </Button>
        </Item>
        <Item label="none">
          <Button loading spinner="none">
            Save
          </Button>
        </Item>
      </Row>
    </Demo>
    <Demo name="As a link" from='to="/path"'>
      <Row>
        <Button variant="outline" to="/dev/design-system">
          Cancel
        </Button>
      </Row>
    </Demo>
    <Demo name="IconButton" from="@/components/IconButton">
      <Row>
        <Item label="sm 32 · muted">
          <IconButton label="Edit" size="sm" tone="muted">
            <SquarePen size={15} aria-hidden />
          </IconButton>
        </Item>
        <Item label="md 36">
          <IconButton label="Close">
            <X size={18} aria-hidden />
          </IconButton>
        </Item>
        <Item label="lg 40">
          <IconButton label="Close" size="lg">
            <X size={20} aria-hidden />
          </IconButton>
        </Item>
        <Item label="xl 44 · link">
          <IconButton label="Back" size="xl" to="/dev/design-system">
            <ChevronLeft size={22} aria-hidden />
          </IconButton>
        </Item>
      </Row>
    </Demo>
  </Section>
)

const Selection = () => {
  const [muscles, setMuscles] = useState(["Back"])
  const [tab, setTab] = useState("all")
  const [pair, setPair] = useState<string[]>(["Chest"])
  return (
    <Section title="Chips and badges" id="ds-chips">
      <Demo name="ToggleChip" from="@/components/ToggleChip">
        <ToggleChipGroup
          mode="multi"
          wrap
          label="Muscle demo"
          value={muscles}
          onChange={setMuscles}
          options={[
            {
              value: "Fav",
              label: (
                <>
                  <Star size={13} aria-hidden />
                  Favourites
                </>
              ),
            },
            ...["Chest", "Back", "Shoulders", "Legs"].map((m) => ({ value: m, label: m })),
          ]}
        />
        <ToggleChipGroup
          mode="multi"
          wrap
          max={2}
          label="Up to 2 demo"
          value={pair}
          onChange={setPair}
          options={["Chest", "Back", "Legs"].map((m) => ({ value: m, label: m }))}
          trailing={<Caption>max={"{2}"}</Caption>}
        />
        <ToggleChipGroup
          mode="single"
          size="sm"
          label="Show demo"
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: "All" },
            { value: "recent", label: "Recent" },
          ]}
          trailing={<Caption>mode="single" size="sm"</Caption>}
        />
      </Demo>
      <Demo name="Badge" from="@/components/Badge">
        <Row>
          <Item label="neutral">
            <Badge>Built-in</Badge>
          </Item>
          <Item label="primary">
            <Badge tone="primary">Custom</Badge>
          </Item>
          <Item label="activity">
            <Badge tone="activity">Active plan</Badge>
          </Item>
        </Row>
      </Demo>
    </Section>
  )
}

const Forms = () => {
  const [query, setQuery] = useState("")
  const [date, setDate] = useState("2026-11-30")
  const [sets, setSets] = useState(3)
  return (
    <Section title="Forms" id="ds-forms">
      <div className="grid gap-4 sm:grid-cols-2">
        <Demo name="Field + input" from="@/components/Form">
          <Field label="Name">
            <input className={input} placeholder="Hammer strength row" />
          </Field>
        </Demo>
        <Demo name="With unit and hint">
          <Field label="Weight" unit="kg" hint="Use the scale's number, no rounding.">
            <input className={input} inputMode="decimal" defaultValue="72.1" />
          </Field>
        </Demo>
        <Demo name="Error" from="shown after the user leaves it empty">
          <Field label="Steps">
            <input className={cn(input, "border-2 border-danger")} aria-invalid placeholder="Required" />
          </Field>
          <span className="text-sm font-bold text-danger">Enter your steps</span>
        </Demo>
        <Demo name="SearchInput" from="@/components/SearchInput">
          <SearchInput label="Search exercises" value={query} onChange={setQuery} />
        </Demo>
        <Demo name="DateField" from="@/components/DateField">
          <DateField aria-label="Start date" value={date} onChange={setDate} className="max-w-xs" />
        </Demo>
        <Demo name="Stepper" from="@/components/Stepper">
          <Stepper label="Sets" value={sets} onChange={setSets} min={1} max={10} className="w-36" />
        </Demo>
        <Demo name="Checkbox" from="@/components/Checkbox">
          <Row>
            <Checkbox>Off</Checkbox>
            <Checkbox defaultChecked>On</Checkbox>
            <Checkbox disabled>Disabled</Checkbox>
          </Row>
        </Demo>
      </div>
    </Section>
  )
}

const infoItems = [
  <InfoItem
    key="steps"
    label="Steps"
    icon={Footprints}
    tone="activity"
    value="8,240"
    unit="/ 10,000"
    progress={{ value: 8240, max: 10000 }}
    onEdit={() => {}}
  />,
  <InfoItem
    key="water"
    label="Water"
    icon={Droplets}
    tone="water"
    value="1.8"
    unit="/ 2.5 L"
    progress={{ value: 1.8, max: 2.5 }}
    onEdit={() => {}}
  />,
  <InfoItem
    key="sleep"
    label="Sleep"
    icon={Moon}
    tone="sleep"
    value="7h 20m"
    unit="/ 8h"
    detail="Quality 8/10"
    progress={{ value: 440, max: 480 }}
    onEdit={() => {}}
  />,
  <InfoItem key="cardio" label="Cardio" icon={Bike} value={null} addLabel="Add cardio" onEdit={() => {}} />,
]

const Surfaces = () => (
  <Section title="Cards and lists" id="ds-cards">
    <Demo name="Card" from="@/components/Card">
      <div className="grid gap-3 sm:grid-cols-3">
        {(["default", "muted", "dashed"] as const).map((tone) => (
          <Card key={tone} tone={tone} className="flex min-h-24 flex-col gap-1">
            <span className="text-sm font-bold">tone="{tone}"</span>
            <Caption>{tone === "default" ? "Most cards" : tone === "muted" ? "Side panel" : "Not recorded"}</Caption>
          </Card>
        ))}
      </div>
    </Demo>
    <Demo name="InfoGroup, columns" from="@/components/InfoGroup">
      <div className="flex flex-col gap-3">
        <Card className="p-0">
          <InfoGroup>{infoItems}</InfoGroup>
        </Card>
        <Card className="px-4">
          <InfoGroup>
            <InfoItem value="5" label="Exercises" />
            <InfoItem value="15" label="Sets" />
            <InfoItem value="50" unit="min" label="Time" />
          </InfoGroup>
        </Card>
      </div>
    </Demo>
    <Demo name="InfoGroup, rows" from='layout="rows"'>
      <Card className="px-4 py-1">
        <InfoGroup layout="rows">{infoItems}</InfoGroup>
      </Card>
    </Demo>
    <SwipeDemo />
    <Demo name="ListItem" from="@/components/ListItem">
      <Card className="px-3.5 py-1">
        <ul className="m-0 list-none p-0">
          <ListItem
            as="li"
            className="border-b border-line-soft"
            start={<ExerciseThumb />}
            title="Bench press"
            subtitle="Chest, barbell"
            end={<Checkbox aria-label="Pick Bench press" />}
          />
          <ListItem
            as="li"
            className="border-b border-line-soft opacity-60"
            start={<ExerciseThumb />}
            title="Barbell row"
            badge={<Badge>In day</Badge>}
            subtitle="Back, barbell"
          />
          <ListItem
            as="li"
            start={<ExerciseThumb />}
            title="Lateral raise"
            subtitle="Shoulders, dumbbell"
            end={
              <IconButton label="Remove Lateral raise" tone="muted">
                <X size={16} aria-hidden />
              </IconButton>
            }
          />
        </ul>
      </Card>
      <ListItem
        as="button"
        type="button"
        variant="card"
        className="hover:bg-surface-2"
        start={
          <span className="grid size-9 flex-none place-items-center rounded-xl bg-primary-50 text-primary-ink">
            <LayoutList size={17} aria-hidden />
          </span>
        }
        title="Templates"
        subtitle="3 saved workouts"
        end={<ChevronRight size={18} className="flex-none text-ink-3" aria-hidden />}
      />
    </Demo>
  </Section>
)

// Sample rows for the pagination demos.
const SAMPLE_PLANS = [
  "Winter cut",
  "Strength base",
  "Deload week",
  "Power phase",
  "Arm focus",
  "Spring cut",
  "Peak week",
  "Summer shred",
  "Recovery block",
  "Autumn bulk",
  "Base building",
  "Knee rehab",
].map((name, i) => ({
  name,
  detail: `${["My 4-day", "PPL", "Upper / Lower", "Full Body"][i % 4]}, ${4 + (i % 5) * 2} weeks`,
}))
const SAMPLE_SETS = [
  ["Squat", "100 kg", "5", "Mon 30 Nov"],
  ["Bench press", "80 kg", "6", "Sat 28 Nov"],
  ["Deadlift", "140 kg", "3", "Fri 27 Nov"],
  ["Overhead press", "50 kg", "8", "Thu 26 Nov"],
  ["Barbell row", "70 kg", "8", "Wed 25 Nov"],
  ["Pull-up", "Bodyweight", "10", "Wed 25 Nov"],
  ["Leg press", "180 kg", "12", "Mon 23 Nov"],
  ["Incline DB press", "28 kg", "10", "Sat 21 Nov"],
  ["Romanian deadlift", "90 kg", "8", "Fri 20 Nov"],
]

const Paging = () => {
  const plans = usePagination({ pageSize: 5 })
  const sets = usePagination({ pageSize: 4 })
  const planRows = paginate(SAMPLE_PLANS, plans.pagination)
  const setRows = paginate(SAMPLE_SETS, sets.pagination)
  return (
    <Section title="Pagination" id="ds-pagination">
      <p className="m-0 text-sm text-ink-2">
        usePagination() holds the page (pageIndex, pageSize, the same shape as TanStack Table) and goes back to the
        first page when its resetKey (filters, search, sort) changes. paginate(rows, pagination) slices a list on the
        client; an API sends its page and a total instead. PaginatedCard draws the page and the ‹ 2 / 3 › footer under
        it, around any content: a list, a table, a grid of cards. One page: no footer.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Demo name="PaginatedCard with a list" from="@/components/PaginatedCard">
          <PaginatedCard {...plans} total={SAMPLE_PLANS.length} label="Plans">
            <ul className="m-0 list-none p-0">
              {planRows.map((p) => (
                <ListItem
                  key={p.name}
                  as="li"
                  className="border-b border-line-soft last:border-b-0"
                  title={p.name}
                  subtitle={p.detail}
                />
              ))}
            </ul>
          </PaginatedCard>
        </Demo>
        <Demo name="PaginatedCard with a table" from="@/hooks/usePagination">
          <PaginatedCard {...sets} total={SAMPLE_SETS.length} label="Best sets" bodyClassName="px-4 pt-2 pb-1">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-2">
                  <th className="pb-2 font-bold">Exercise</th>
                  <th className="pb-2 font-bold">Weight</th>
                  <th className="pb-2 text-right font-bold">Reps</th>
                  <th className="pb-2 pl-3 text-right font-bold max-sm:hidden">Date</th>
                </tr>
              </thead>
              <tbody>
                {setRows.map(([name, weight, reps, date]) => (
                  <tr key={name} className="border-t border-line-soft">
                    <td className="py-2.5 font-bold">{name}</td>
                    <td className="py-2.5 text-ink-2 tabular-nums">{weight}</td>
                    <td className="py-2.5 text-right tabular-nums">{reps}</td>
                    <td className="py-2.5 pl-3 text-right text-ink-2 max-sm:hidden">{date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PaginatedCard>
        </Demo>
      </div>
    </Section>
  )
}

const Feedback = () => (
  <Section title="Feedback" id="ds-feedback">
    <div className="grid gap-5 sm:grid-cols-2">
      <Demo name="Spinner" from="@/components/Spinner">
        <Row>
          <Spinner className="size-5 text-ink-2" />
          <Spinner />
          <Spinner className="size-14 text-primary" />
        </Row>
      </Demo>
      <Demo name="Skeleton" from="@/components/Skeleton">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/4 rounded-md" />
          <Skeleton className="h-4 w-1/2 rounded-md" />
          <Skeleton className="h-16 rounded-3xl" />
        </div>
      </Demo>
      <Demo name="ProgressBar" from="@/components/ProgressBar">
        <div className="flex flex-col gap-3">
          <ProgressBar value={140} max={150} color="var(--color-protein)" />
          <ProgressBar value={230} max={250} color="var(--color-carbs)" />
          <ProgressBar value={3} max={12} color="var(--color-activity)" />
        </div>
      </Demo>
      <Demo name="ProgressRing" from="@/components/ProgressRing">
        <Row>
          <ProgressRing
            className="size-24"
            value={1640}
            max={2200}
            color="var(--color-primary)"
            trackColor="var(--color-primary-50)"
            label="1,640 of 2,200 kcal"
          >
            <span className="text-lg font-extrabold tabular-nums">1,640</span>
          </ProgressRing>
          <ProgressRing
            className="size-24"
            value={0}
            max={1}
            color="var(--color-primary)"
            trackColor="var(--color-line)"
            label="Nothing logged"
          >
            <span className="text-xs text-ink-2 italic">Empty</span>
          </ProgressRing>
        </Row>
      </Demo>
    </div>
  </Section>
)

const Overlays = () => {
  const [open, setOpen] = useState<"dialog" | "sheet" | null>(null)
  return (
    <Section title="Overlays and empty states" id="ds-overlays">
      <Demo name="Dialog and Sheet" from="@/components/Dialog · @/components/Sheet">
        <Row>
          <Button variant="outline" onClick={() => setOpen("dialog")}>
            Open Dialog
          </Button>
          <Button variant="outline" onClick={() => setOpen("sheet")}>
            Open Sheet
          </Button>
        </Row>
      </Demo>
      {open === "dialog" && (
        <Dialog title="Copy to other days" subtitle="Mon, Upper, 3 exercises" onClose={() => setOpen(null)}>
          {(close) => (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button onClick={close}>Copy</Button>
            </div>
          )}
        </Dialog>
      )}
      {open === "sheet" && (
        <Sheet label="Demo sheet" onClose={() => setOpen(null)}>
          {(close) => (
            <div className="flex flex-col gap-4 p-4">
              <div className="flex items-center gap-2">
                <IconButton label="Close" size="lg" onClick={close} className="-ml-2">
                  <X size={20} aria-hidden />
                </IconButton>
                <h2 className="m-0 text-xl font-extrabold">Full-screen sheet</h2>
              </div>
              <p className="m-0 text-sm text-ink-2">
                For a whole task over the page, like the exercise picker on phones.
              </p>
            </div>
          )}
        </Sheet>
      )}
      <Demo name="NotFound" from="@/components/NotFound">
        <div className="rounded-3xl border border-dashed border-line [&>div]:min-h-0 [&>div]:py-8">
          <NotFound
            title="Food not found"
            description="It may have been deleted, or the link is wrong."
            backTo="/dev/design-system"
            backLabel="Back to food log"
          />
        </div>
      </Demo>
    </Section>
  )
}

export const Components = () => (
  <>
    <Buttons />
    <Selection />
    <Forms />
    <FormKit />
    <Surfaces />
    <Paging />
    <Feedback />
    <Overlays />
  </>
)
