import { DatePicker } from "@/components/DatePicker"
import { TopBarTitle } from "@/components/TopBarTitle"

type Props = { date: Date; today: Date; isToday: boolean; onSelect: (d: Date) => void }

// "Today" or the weekday, with the date as a pill that opens the date picker (any past day, not just this
// week). Mobile: top of the page. Desktop: in the top bar.
export const DayHeader = ({ date, today, isToday, onSelect }: Props) => {
  const title = isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long" })
  const picker = <DatePicker date={date} max={today} onSelect={onSelect} />

  return (
    <>
      <header className="page-header flex items-center gap-3 lg:hidden">
        <h1 className="m-0 min-w-0 flex-1 truncate text-2xl leading-7.5 font-extrabold tracking-tight">{title}</h1>
        {picker}
      </header>
      <TopBarTitle>
        <h1 className="m-0 truncate text-xl font-extrabold tracking-tight">{title}</h1>
        <div className="self-center">{picker}</div>
      </TopBarTitle>
    </>
  )
}
