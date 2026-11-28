import { Card } from '@/components/Card'
import type { ReactNode } from 'react'

// One block of the page, like "Colour" or "Buttons": a title rule, then its demos.
export const Section = ({ title, id, children }: { title: string; id: string; children: ReactNode }) => (
  <Card as="section" aria-labelledby={id} className="flex flex-col gap-5 p-5 lg:p-6">
    <h2 id={id} className="m-0 border-b border-line pb-3 text-sm font-extrabold">
      {title}
    </h2>
    {children}
  </Card>
)

// A labelled demo: the component's name and where it's imported from, then the live thing.
export const Demo = ({ name, from, children }: { name: string; from?: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-sm font-bold">{name}</span>
      {from && <code className="text-xs text-ink-3">{from}</code>}
    </div>
    {children}
  </div>
)

// Small grey caption under a demo item: "Default", "Disabled", "sm 32px".
export const Caption = ({ children }: { children: ReactNode }) => (
  <span className="text-xs font-semibold text-ink-3">{children}</span>
)
