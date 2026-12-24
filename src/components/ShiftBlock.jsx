import { dateOf, shiftTimes, shortDate, weekdayName } from '../dates.js'

/** One shift that opens the edit form. */
export default function ShiftBlock({ shift, showName, onOpen }) {
  const day = dateOf(shift.startTime)
  return (
    <button
      type="button"
      className="shift-block"
      aria-label={`Edit ${shift.employeeName}, ${shiftTimes(shift)}, ${weekdayName(day)} ${shortDate(day)}`}
      onClick={() => onOpen(shift)}
    >
      {showName && <span className="shift-block-name">{shift.employeeName}</span>}
      {shiftTimes(shift)}
    </button>
  )
}
