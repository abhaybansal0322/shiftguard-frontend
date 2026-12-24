import { addDays, getToday, weekTitle } from '../dates.js'

/** The week's dates and the buttons to change it. children sit beside the buttons. */
export default function WeekNav({ monday, onGoTo, children }) {
  return (
    <div className="week-nav">
      <h2 className="week-title" aria-live="polite">
        {weekTitle(monday)}
      </h2>
      <div className="week-buttons">
        <button type="button" className="btn btn-quiet" onClick={() => onGoTo(addDays(monday, -7))}>
          <i className="bi bi-chevron-left me-1" aria-hidden="true" />
          Previous
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => onGoTo(getToday())}>
          This week
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => onGoTo(addDays(monday, 7))}>
          Next
          <i className="bi bi-chevron-right ms-1" aria-hidden="true" />
        </button>
      </div>
      {children}
    </div>
  )
}
