import { DatePicker } from "@/components/DatePicker"
import { PageHeader } from "@/components/PageHeader"

type Props = { date: Date; today: Date; isToday: boolean; onSelect: (d: Date) => void }

// "Today" or the weekday, with the date as a pill that opens the date picker (any past day, not just this
// week). Mobile: top of the page. Desktop: in the top bar.
export const DayHeader = ({ date, today, isToday, onSelect }: Props) => {
  const title = isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long" })
  const picker = <DatePicker date={date} max={today} onSelect={onSelect} />

  return (
    <PageHeader
      title={title}
      mobileComponents={[picker]}
      tabletComponents={[picker]}
      pcComponents={[<DatePicker key="date" date={date} max={today} onSelect={onSelect} size="sm" />]}
    />
  )
}
