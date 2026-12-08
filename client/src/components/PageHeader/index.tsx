import { IconButton } from "@/components/IconButton"
import { TopBarTitle } from "@/components/TopBarTitle"
import { ChevronLeft } from "lucide-react"
import { Fragment, type ReactNode } from "react"

type Props = {
  title: string
  /** Shown before the title in the desktop top bar, e.g. "Gym /". */
  crumb?: string
  /** Adds a Back button before the title on phones and tablets (desktop has the sidebar). */
  backTo?: string
  /** What Back is called for screen readers, e.g. "All plans". Default "Back". */
  backLabel?: string
  /** Beside the title on every device. */
  children?: ReactNode
  /** Only on phones (< md). */
  mobileComponents?: ReactNode[]
  /** Only on tablets (md to lg). */
  tabletComponents?: ReactNode[]
  /** Only on desktop (lg and up), in the top bar. */
  pcComponents?: ReactNode[]
}

const list = (items: ReactNode[]) => items.map((item, i) => <Fragment key={i}>{item}</Fragment>)

// A page's title row. Phone and tablet: a sticky header at the top of the page. Desktop: the same title in
// AppLayout's top bar. children show everywhere; the *Components props add controls on one device only.
export const PageHeader = ({
  title,
  crumb,
  backTo,
  backLabel = "Back",
  children,
  mobileComponents = [],
  tabletComponents = [],
  pcComponents = [],
}: Props) => (
  <>
    <TopBarTitle>
      {/* Own row, centred: the top bar lines titles up by baseline, which leaves a pill too high. */}
      <div className="flex min-w-0 items-center gap-3 self-center">
        {crumb && <span className="text-sm text-ink-2">{crumb}</span>}
        <h1 className="m-0 truncate text-xl font-extrabold tracking-tight">{title}</h1>
        {children}
        {list(pcComponents)}
      </div>
    </TopBarTitle>

    {/* Phones and tablets only: desktop has the title in the top bar. */}
    <header className="page-header flex min-h-11 items-center gap-2 lg:hidden">
      {backTo && (
        <IconButton label={backLabel} size="xl" to={backTo} className="-ml-2.5">
          <ChevronLeft size={22} aria-hidden />
        </IconButton>
      )}
      <h1 className="m-0 min-h-10 min-w-0 flex-1 truncate text-2xl leading-7.5 font-extrabold tracking-tight">
        {title}
      </h1>
      {children}
      <div className="contents min-h-10 md:hidden">{list(mobileComponents)}</div>
      <div className="contents min-h-10 max-md:hidden">{list(tabletComponents)}</div>
    </header>
  </>
)
