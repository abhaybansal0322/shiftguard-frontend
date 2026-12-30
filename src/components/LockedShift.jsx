import { useRef } from 'react'
import { dateOf, dayText, shiftTimes } from '../dates.js'
import { shiftLength } from '../hours.js'
import AlertBadges from './AlertBadges.jsx'
import Dialog from './Dialog.jsx'

/** The details of a shift with logged hours, which the manager cannot change. */
export default function LockedShift({ shift, onClose }) {
  const dialog = useRef(null)
  return (
    <Dialog ref={dialog} title={shift.employeeName} small onClose={onClose}>
      <p className="mb-2">
        {dayText(dateOf(shift.startTime))}, {shiftTimes(shift)}
      </p>
      <p>{shiftLength(shift)}</p>
      <AlertBadges alerts={shift.alerts} showMessages />
      <p className="notice mt-3">
        <i className="bi bi-lock" aria-hidden="true" />
        Hours are already logged, so this shift cannot be changed.
      </p>
      <div className="dialog-buttons">
        <button type="button" className="btn btn-quiet ms-auto" onClick={() => dialog.current.close()}>
          Close
        </button>
      </div>
    </Dialog>
  )
}
