import { TopBarTitle } from "@/components/TopBarTitle"
import { DevTabs } from "../partials/DevTabs"
import { SummaryDemo } from "./partials/SummaryDemo"
import { GoalsDemo } from "./partials/GoalsDemo"
import { MealDemo } from "./partials/MealDemo"
import { PhotoDemo } from "./partials/PhotoDemo"
import { EntryDemo } from "./partials/EntryDemo"

// Dev only (router/devRoutes.ts): the food diary's pieces on their own, with sample data, one per PR.
const FoodDevPage = () => (
  <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <TopBarTitle>
      <span className="text-sm text-ink-2">Dev /</span>
      <h1 className="m-0 text-xl font-extrabold tracking-tight">Food components</h1>
    </TopBarTitle>
    <DevTabs />
    <h1 className="m-0 text-2xl font-extrabold tracking-tight lg:hidden">Food components</h1>
    <SummaryDemo />
    <GoalsDemo />
    <MealDemo />
    <PhotoDemo />
    <EntryDemo />
  </div>
)

export default FoodDevPage
