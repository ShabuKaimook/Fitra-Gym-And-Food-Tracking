import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { useEffect, useState, type ReactNode } from "react"

type Props = {
  /** One card each: swiped between on phones, side by side from lg. */
  pages: { label: string; content: ReactNode }[]
}

const OPTIONS = {
  // Side by side from lg, so nothing to swipe.
  breakpoints: { "(min-width: 1024px)": { active: false } },
  // A sheet opened from a card sits inside it in the DOM: dragging there must not move the cards.
  watchDrag: (_: unknown, event: Event) => !(event.target as Element).closest("dialog"),
}

export const SummaryCarousel = ({ pages }: Props) => {
  const [api, setApi] = useState<CarouselApi>()
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!api) return
    const sync = () => setActive(api.selectedScrollSnap())
    api.on("select", sync).on("reInit", sync)
    return () => {
      api.off("select", sync).off("reInit", sync)
    }
  }, [api])

  return (
    <Carousel opts={OPTIONS} setApi={setApi}>
      <CarouselContent className="lg:grid lg:grid-cols-2 lg:gap-3.5">
        {pages.map((p) => (
          <CarouselItem key={p.label} className="flex">
            <Card
              as="section"
              aria-label={p.label}
              className="flex w-full min-w-0 flex-col justify-between gap-3.5 lg:justify-start lg:p-5"
            >
              {p.content}
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex justify-center lg:hidden">
        {pages.map((p, i) => (
          <Button
            key={p.label}
            variant="plain"
            size="none"
            className="grid h-5 w-3.5 place-items-center"
            aria-label={`Show ${p.label.toLowerCase()}`}
            aria-current={i === active}
            onClick={() => api?.scrollTo(i)}
          >
            <span className={`size-2 rounded-full ${i === active ? "bg-primary" : "bg-track"}`} />
          </Button>
        ))}
      </div>
    </Carousel>
  )
}
