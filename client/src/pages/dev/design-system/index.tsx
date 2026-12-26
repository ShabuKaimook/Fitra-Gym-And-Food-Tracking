import { TopBarTitle } from "@/components/TopBarTitle"
import { DevTabs } from "../partials/DevTabs"
import { Components } from "./partials/Components"
import { Foundations } from "./partials/Foundations"

// Dev only (router/devRoutes.ts, left out of production builds): the design system's tokens and every
// shared component, live, so changes to index.css or components/ show up here first. Not linked from the nav.
const DesignSystemPage = () => (
  <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
    <TopBarTitle>
      <span className="text-sm text-ink-2">Dev /</span>
      <h1 className="m-0 text-xl font-extrabold tracking-tight">Design system</h1>
    </TopBarTitle>
    <DevTabs />
    <header className="flex flex-col gap-1">
      <h1 className="m-0 text-2xl font-extrabold tracking-tight lg:hidden">Design system</h1>
      <p className="m-0 text-xs text-ink-2">
        Tokens from <code>index.css</code> and the shared components in <code>components/</code>, rendered live. Rules
        and reasoning live in <code>ai-docs/design-system.md</code>.
      </p>
    </header>
    <Foundations />
    <Components />
  </div>
)

export default DesignSystemPage
