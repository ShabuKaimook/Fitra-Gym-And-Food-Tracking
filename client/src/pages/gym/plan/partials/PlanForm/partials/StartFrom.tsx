import { Button } from "@/components/Button"
import { Dialog } from "@/components/Dialog"
import { ListItem } from "@/components/ListItem"
import { ScrollRail } from "@/components/ScrollRail"
import { countOf } from "@/pages/gym/plan/plan"
import { cn } from "cn"
import { useState } from "react"
import type { PlanFormState, PlanSource } from "../hooks/usePlanForm"

type Props = {
  form: PlanFormState
  /** A card each. */
  sources: PlanSource[]
  /** The user's plans, behind the Copy a plan card. */
  plans: PlanSource[]
}

// What a new plan starts from: nothing, a ready-made one, or one of the user's own. Everything it fills in can then
// be changed; what it came from stays as it is. Asks before replacing exercises added or changed since.
export const StartFrom = ({ form: f, sources, plans }: Props) => {
  const [picking, setPicking] = useState(false)
  // Waiting for a yes to replace what's in the days.
  const [replacing, setReplacing] = useState<PlanSource>()
  const copied = plans.some((p) => p.key === f.source.key)

  const pick = (source: PlanSource) => (f.unsavedExercises > 0 ? setReplacing(source) : f.startFrom(source))

  const card = (key: string, title: string, subtitle: string, on: boolean, onClick: () => void) => (
    <Button
      key={key}
      variant="plain"
      size="none"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex min-h-16 max-w-56 min-w-34.5 flex-none snap-start flex-col items-start justify-center gap-0.5 rounded-2xl border px-3.5 py-3 text-left xl:max-w-none xl:min-w-0 xl:flex-1",
        // The thicker line is drawn inside, so picking a card doesn't move the others.
        on
          ? "border-primary bg-primary-50 text-primary-ink inset-ring inset-ring-primary"
          : "border-line bg-surface hover:bg-surface-2",
      )}
    >
      <span className="w-full truncate text-base font-extrabold tracking-tight">{title}</span>
      <span className={cn("w-full truncate text-xs font-semibold", !on && "text-ink-2")}>{subtitle}</span>
    </Button>
  )

  return (
    <section aria-labelledby="start-title" className="flex flex-col gap-2.5 max-lg:pt-2">
      <h2 id="start-title" className="m-0 type-card-title font-extrabold">
        Start from
      </h2>
      <ScrollRail
        role="group"
        label="Start from"
        scrollLabel="More to start from"
        watch={sources}
        // Copying a plan picks the last card, off screen on phones.
        current={copied ? sources.length : sources.findIndex((s) => s.key === f.source.key)}
        className="max-md:-mr-4"
        rowClassName="gap-2 max-md:pr-4 xl:gap-3"
      >
        {sources.map((s) => card(s.key, s.title, s.subtitle, f.source.key === s.key, () => pick(s)))}
        {plans.length > 0 &&
          card("copy", "Copy a plan", copied ? f.source.title : "From your old plans", copied, () => setPicking(true))}
      </ScrollRail>

      {picking && (
        <Dialog
          title="Copy a plan"
          subtitle="You get a copy to change. The old plan stays as it is."
          onClose={() => setPicking(false)}
          className="max-w-md"
        >
          {(close) => (
            <ul data-scroll-area className="m-0 -mb-2 max-h-[60dvh] list-none overflow-y-auto overscroll-contain p-0">
              {plans.map((p) => (
                <li key={p.key} className="border-b border-line-soft last:border-b-0">
                  <ListItem
                    as="button"
                    type="button"
                    title={p.title}
                    subtitle={p.subtitle}
                    className="min-h-14 w-full cursor-pointer"
                    onClick={() => {
                      close()
                      pick(p)
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </Dialog>
      )}
      {replacing && (
        <Dialog
          title="Replace your days?"
          subtitle={`Starting from ${replacing.title} replaces the ${countOf(f.unsavedExercises, "exercise")} in your days.`}
          onClose={() => setReplacing(undefined)}
        >
          {(close) => (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  f.startFrom(replacing)
                  close()
                }}
              >
                Replace
              </Button>
            </div>
          )}
        </Dialog>
      )}
    </section>
  )
}
