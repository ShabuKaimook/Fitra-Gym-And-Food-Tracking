import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { useRef, useState, type ReactNode } from "react"

type Props = {
  /** One card each: swiped between on phones, side by side from lg. */
  pages: { label: string; content: ReactNode }[]
}

export const SummaryCarousel = ({ pages }: Props) => {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Only once it stops: in Safari a re-render mid-scroll halts a smooth scroll where it is.
  const onScroll = () => {
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const el = ref.current
      if (el) setActive(Math.round(el.scrollLeft / el.clientWidth))
    }, 120)
  }
  const show = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" })

  return (
    <div className="flex flex-col">
      <div
        ref={ref}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto lg:grid lg:grid-cols-2 lg:gap-3.5 lg:overflow-visible"
      >
        {pages.map((p) => (
          <Card
            key={p.label}
            as="section"
            aria-label={p.label}
            className="flex w-full min-w-0 flex-none snap-center flex-col justify-between gap-3.5 lg:justify-start lg:p-5"
          >
            {p.content}
          </Card>
        ))}
      </div>
      <div className="flex justify-center lg:hidden">
        {pages.map((p, i) => (
          <Button
            key={p.label}
            variant="plain"
            size="none"
            className="grid h-5 w-3.5 place-items-center"
            aria-label={`Show ${p.label.toLowerCase()}`}
            aria-current={i === active}
            onClick={() => show(i)}
          >
            <span className={`size-2 rounded-full ${i === active ? "bg-primary" : "bg-track"}`} />
          </Button>
        ))}
      </div>
    </div>
  )
}
