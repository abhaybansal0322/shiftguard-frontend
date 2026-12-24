import { dateOf, daysOfWeek, getToday } from '../dates.js'
import DayLabel from './DayLabel.jsx'
import Placeholder from './Placeholder.jsx'

/** One card per day, Monday to Sunday. Without shifts, it is loading. renderShift draws one shift. */
export default function DayCards({ monday, shifts, renderShift }) {
  return (
    <ol className="day-cards">
      {daysOfWeek(monday).map((date) => {
        const dayShifts = shifts?.filter((shift) => dateOf(shift.startTime) === date)
        const isEmpty = dayShifts?.length === 0
        return (
          <li
            key={date}
            className={`card day-card ${isEmpty ? 'day-card-empty' : ''} ${date === getToday() ? 'is-today' : ''}`}
          >
            <h3 className="day-label">
              <DayLabel date={date} />
            </h3>
            <div className="day-shifts">
              {!dayShifts && <Placeholder />}
              {isEmpty ? 'No shift' : dayShifts?.map(renderShift)}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
