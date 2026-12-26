// shadcn carousel, trimmed to what the app uses: no arrow buttons, horizontal only.
import { cn } from "cn"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import { createContext, useContext, useEffect, type ComponentProps } from "react"

export type CarouselApi = UseEmblaCarouselType[1]
type Options = Parameters<typeof useEmblaCarousel>[0]

const CarouselContext = createContext<UseEmblaCarouselType[0] | null>(null)

type CarouselProps = ComponentProps<"div"> & { opts?: Options; setApi?: (api: CarouselApi) => void }

export const Carousel = ({ opts, setApi, className, ...props }: CarouselProps) => {
  const [ref, api] = useEmblaCarousel(opts)

  useEffect(() => {
    if (api) setApi?.(api)
  }, [api, setApi])

  return (
    <CarouselContext.Provider value={ref}>
      <div data-slot="carousel" aria-roledescription="carousel" className={cn("relative", className)} {...props} />
    </CarouselContext.Provider>
  )
}

export const CarouselContent = ({ className, ...props }: ComponentProps<"div">) => {
  const ref = useContext(CarouselContext)
  return (
    <div ref={ref} data-slot="carousel-content" className="overflow-hidden lg:overflow-visible">
      <div className={cn("flex", className)} {...props} />
    </div>
  )
}

export const CarouselItem = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    role="group"
    aria-roledescription="slide"
    data-slot="carousel-item"
    className={cn("min-w-0 shrink-0 grow-0 basis-full", className)}
    {...props}
  />
)
