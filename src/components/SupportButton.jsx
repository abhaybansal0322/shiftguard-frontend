import { dateOf, dayText, shiftTimes } from '../dates.js'

/** Only for a shift with alerts. */
export default function SupportButton({ shift, onAsk }) {
  if (shift.alerts.length === 0) return null
  return (
    <button type="button" className="btn btn-sm btn-quiet mt-2" onClick={() => onAsk(shift)}>
      <i className="bi bi-chat-heart me-2" aria-hidden="true" />
      Ask for support
      <span className="visually-hidden">
        {' '}
        about {dayText(dateOf(shift.startTime))}, {shiftTimes(shift)}
      </span>
    </button>
  )
}
