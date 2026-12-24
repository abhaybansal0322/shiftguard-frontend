import { dateOf, dayText, shiftTimes } from '../dates.js'
import { shiftLength } from '../hours.js'
import AlertBadges from './AlertBadges.jsx'

/** One shift that opens the edit form, or its details once hours are logged. */
export default function ShiftBlock({ shift, showName, onOpen }) {
  const isLogged = shift.actualHours !== null
  const label = [
    `${isLogged ? 'View' : 'Edit'} ${shift.employeeName}, ${shiftTimes(shift)}, ${dayText(dateOf(shift.startTime))}`,
    isLogged && shiftLength(shift),
    ...shift.alerts.map((alert) => alert.message),
  ]
  return (
    <button
      type="button"
      className="shift-block"
      aria-label={label.filter(Boolean).join('. ')}
      onClick={() => onOpen(shift)}
    >
      {showName && <span className="shift-block-name">{shift.employeeName}</span>}
      {shiftTimes(shift)}
      <AlertBadges alerts={shift.alerts} />
      {isLogged && (
        <span className="shift-block-logged">
          <i className="bi bi-lock" aria-hidden="true" /> Logged
        </span>
      )}
    </button>
  )
}
