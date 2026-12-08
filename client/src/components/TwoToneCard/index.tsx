import { Card } from "@/components/Card"
import { cn } from "cn"
import type { ComponentProps, ReactNode } from "react"

type Props = Omit<ComponentProps<typeof Card>, "children"> & {
  /** Header content, on the coloured top half. */
  top: ReactNode
  /** Body content, on the bottom half. */
  bottom: ReactNode
  /** Top half's background, text colour and layout. Default: solid primary (orange). */
  topClassName?: string
  /** Bottom half's background and layout. Default: white. */
  bottomClassName?: string
}

// A card split in two: a coloured header over a plain body (the active plan card). Each half is one
// colour; put whatever you like in `top` and `bottom`. Padding defaults to p-4 / px-4 py-3.
export const TwoToneCard = ({ top, bottom, topClassName, bottomClassName, className, ...props }: Props) => (
  <Card className={cn("overflow-hidden p-0", className)} {...props}>
    <div className={cn("bg-primary p-4 text-on-primary", topClassName)}>{top}</div>
    <div className={cn("bg-surface px-4 py-3", bottomClassName)}>{bottom}</div>
  </Card>
)
