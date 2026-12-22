import { Button } from "@/components/Button"
import { DatePicker } from "@/components/DatePicker"
import { PageHeader } from "@/components/PageHeader"
import { useStartWorkout } from "@/components/StartWorkoutDialog/context"
import { ROUTE_PATHS } from "@/constants/routePaths"
import { useSelectedDate } from "@/hooks/useSelectedDate"
import { Play } from "lucide-react"
import { Outlet, useLocation } from "react-router-dom"
import { GymTabs } from "../partials/GymTabs"

// The frame of Gym's tabbed pages (Overview, Plans): page header, then the tab bar (phones), then the page.
// Overview's header carries the day picker (the day lives in the URL, so the page reads it too).
const GymLayout = () => {
  const { pathname } = useLocation()
  const { date, today, select } = useSelectedDate()
  const startWorkout = useStartWorkout()
  const picker = <DatePicker date={date} max={today} onSelect={select} size="sm" />
  // Always today's workout, whatever day the picker shows (the Today card starts the picked day's).
  const start = (
    <Button size="sm" aria-label="Start today's workout" onClick={() => startWorkout()}>
      <Play size={14} aria-hidden />
      Start
    </Button>
  )

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      {pathname.startsWith(ROUTE_PATHS.PLANS) ? (
        <PageHeader title="Plans" crumb="Gym /" />
      ) : (
        <PageHeader
          title="Gym"
          mobileTitleComponents={[picker]}
          mobileComponents={[start]}
          pcComponents={[<DatePicker key="date" date={date} max={today} onSelect={select} />, start]}
        />
      )}
      <GymTabs />
      <Outlet />
    </div>
  )
}

export default GymLayout
