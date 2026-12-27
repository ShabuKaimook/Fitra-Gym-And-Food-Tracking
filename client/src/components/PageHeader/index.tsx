import { IconButton } from "@/components/IconButton"
import { TopBarTitle } from "@/components/TopBarTitle"
import { cn } from "cn"
import { ChevronLeft } from "lucide-react"
import { Fragment, type ReactNode } from "react"

type Props = {
  title: string
  /** A longer title from md up, when it differs. */
  pcTitle?: string
  /** Shown before the title in the desktop top bar, e.g. "Gym /". */
  crumb?: string
  /** Adds a Back button before the title on phones (md and up has the sidebar). */
  backTo?: string
  /** What Back is called for screen readers, e.g. "All plans". Default "Back". */
  backLabel?: string
  /** A smaller title on phones, for a header with much beside it. */
  compact?: boolean
  /** Beside the title on every device. */
  children?: ReactNode
  /** Only on phones (< md), at the right edge. */
  mobileComponents?: ReactNode[]
  /** Only on phones (< md), right after the title, e.g. a date picker, so the right edge keeps just the action. */
  mobileTitleComponents?: ReactNode[]
  /** Only from md up, in the top bar. */
  pcComponents?: ReactNode[]
}

const list = (items: ReactNode[]) => items.map((item, i) => <Fragment key={i}>{item}</Fragment>)

// A page's title row. Phone: a sticky header at the top of the page. md and up: the same title in
// AppLayout's top bar. children show everywhere; the *Components props add controls on one device only.
export const PageHeader = ({
  title,
  pcTitle = title,
  crumb,
  backTo,
  backLabel = "Back",
  compact,
  children,
  mobileComponents = [],
  mobileTitleComponents = [],
  pcComponents = [],
}: Props) => (
  <>
    <TopBarTitle>
      {/* Own row, centred: the top bar lines titles up by baseline, which leaves a pill too high. */}
      <div className="flex min-w-0 items-center gap-3 self-center">
        {crumb && <span className="text-sm text-ink-2">{crumb}</span>}
        <h1 className="m-0 truncate text-xl font-extrabold tracking-tight">{pcTitle}</h1>
        {children}
        {list(pcComponents)}
      </div>
    </TopBarTitle>

    {/* Phones only: md and up has the title in the top bar. */}
    <header className="page-header flex min-h-11 items-center gap-2 md:hidden">
      {backTo && (
        <IconButton label={backLabel} size="xl" to={backTo} className="-ml-2.5">
          <ChevronLeft size={22} aria-hidden />
        </IconButton>
      )}
      <h1
        className={cn(
          "m-0 min-h-10 min-w-0 truncate leading-7.5 font-extrabold tracking-tight",
          compact ? "content-center text-lg" : "text-2xl",
        )}
      >
        {title}
      </h1>
      {list(mobileTitleComponents)}
      {/* Pushes children and mobileComponents to the right edge. */}
      <div className="flex-1" />
      {children}
      {list(mobileComponents)}
    </header>
  </>
)
