import { getToday, shortDate, weekdayName } from '../dates.js'

/** Such as Thu, 24 Dec, and the word Today when it is. */
export default function DayLabel({ date }) {
  return (
    <>
      <span className="day-weekday">{weekdayName(date)} </span>
      <span className="day-date">{shortDate(date)}</span>
      {date === getToday() && <span className="day-today">Today</span>}
    </>
  )
}
