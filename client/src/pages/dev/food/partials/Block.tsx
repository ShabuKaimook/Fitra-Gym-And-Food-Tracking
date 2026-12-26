import type { ReactNode } from "react"

// One component's demos, with no card around them, so each shows at the width it has on the real page.
export const Block = ({ name, from, children }: { name: string; from: string; children: ReactNode }) => (
  <section aria-label={name} className="flex flex-col gap-2.5 border-t border-line pt-4">
    <div>
      <h2 className="m-0 text-sm font-extrabold">{name}</h2>
      <code className="text-xs text-ink-3">{from}</code>
    </div>
    {children}
  </section>
)
