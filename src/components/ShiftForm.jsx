import { useRef, useState } from 'react'
import { createShift, deleteShift, updateShift } from '../api/client.js'
import { addDays, dateOf, dayText, formatLength, isDate, minutesBetween, shiftTimes, timeOf } from '../dates.js'
import AlertBadges from './AlertBadges.jsx'
import Dialog from './Dialog.jsx'
import FieldError from './FieldError.jsx'

// In the order they appear. The names match the fields in the API's errors.
const FIELDS = ['employeeId', 'startDate', 'startTime', 'endDate', 'endTime']
const MAX_MINUTES = 24 * 60

/** The same rules as the backend, which checks them again. */
function findMistakes({ employeeId, startDate, startTime, endDate, endTime }) {
  const mistakes = {}
  if (!employeeId) mistakes.employeeId = 'Please choose an employee.'
  if (!startDate) mistakes.startDate = 'Please enter a start date.'
  if (!startTime) mistakes.startTime = 'Please enter a start time.'
  if (!endDate) mistakes.endDate = 'Please enter an end date.'
  if (!endTime) mistakes.endTime = 'Please enter an end time.'
  const minutes = minutesBetween(startDate, startTime, endDate, endTime)
  if (minutes <= 0) mistakes.endTime = 'The end time must be after the start time.'
  if (minutes > MAX_MINUTES) mistakes.endTime = 'A shift cannot be longer than 24 hours.'
  return mistakes
}

/**
 * Adds a shift, or edits and deletes the given one. onDone gets 'saved' with the new shift, 'deleted', 'gone', or
 * 'locked' when the employee logged hours in the meantime.
 * onClose runs whenever the dialog closes, whatever the reason.
 */
export default function ShiftForm({ shift, team, employeeId, date, onDone, onClose }) {
  const dialog = useRef(null)
  const [values, setValues] = useState(
    shift
      ? {
          employeeId: shift.employeeId,
          startDate: dateOf(shift.startTime),
          startTime: timeOf(shift.startTime),
          endDate: dateOf(shift.endTime),
          endTime: timeOf(shift.endTime),
        }
      : { employeeId, startDate: date, startTime: '', endDate: date, endTime: '' },
  )
  const [mistakes, setMistakes] = useState({})
  // The last error that is not about a single field
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  // null until Delete is pressed, then true, then false after "Keep shift"
  const [askingToDelete, setAskingToDelete] = useState(null)

  // The browser gives the focus back only when the dialog is closed, not when it is removed from the page
  function finish(result, savedShift) {
    dialog.current?.close()
    onDone(result, savedShift)
  }

  function change({ target: { name, value } }) {
    const next = { ...values, [name]: value }
    if (name !== 'endDate' && name !== 'employeeId' && isDate(next.startDate)) {
      const endsNextDay = next.startTime && next.endTime && next.endTime < next.startTime
      next.endDate = endsNextDay ? addDays(next.startDate, 1) : next.startDate
    }
    setValues(next)
  }

  function showMistakes(form, found) {
    setMistakes(found)
    form.elements[FIELDS.find((name) => found[name])].focus()
  }

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setError(null)
    const found = findMistakes(values)
    if (Object.keys(found).length > 0) {
      showMistakes(form, found)
      return
    }

    setMistakes({})
    setBusy(true)
    const times = {
      startTime: `${values.startDate}T${values.startTime}`,
      endTime: `${values.endDate}T${values.endTime}`,
    }
    try {
      const saved = shift
        ? await updateShift(shift.id, times)
        : await createShift({ employeeId: Number(values.employeeId), ...times })
      finish('saved', saved)
    } catch (e) {
      setBusy(false)
      if (shift && e.status === 404) finish('gone')
      else if (shift && e.status === 409) finish('locked')
      else if (FIELDS.some((name) => e.fields?.[name])) showMistakes(form, e.fields)
      else setError(e)
    }
  }

  async function remove() {
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      await deleteShift(shift.id)
      finish('deleted')
    } catch (e) {
      setBusy(false)
      if (e.status === 404) finish('gone')
      else if (e.status === 409) finish('locked')
      else setError(e)
    }
  }

  function field(name, label, type) {
    return (
      <div>
        <label className="form-label" htmlFor={name}>
          {label}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          // Without it, the browser lets people type a year with six digits
          max={type === 'date' ? '9999-12-31' : undefined}
          className="form-control"
          value={values[name]}
          onChange={change}
          aria-invalid={Boolean(mistakes[name])}
          aria-describedby={mistakes[name] && `${name}-error`}
        />
        <FieldError id={`${name}-error`} message={mistakes[name]} />
      </div>
    )
  }

  const errorMessage = error && (
    <p className="notice notice-error" role="alert">
      <i className="bi bi-exclamation-circle" aria-hidden="true" />
      {error.message}
    </p>
  )
  const spinner = busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
  const minutes = minutesBetween(values.startDate, values.startTime, values.endDate, values.endTime)

  let title = shift ? 'Edit shift' : 'Add shift'
  if (askingToDelete) {
    title = `Delete ${shift.employeeName.split(' ')[0]}’s shift on ${dayText(dateOf(shift.startTime))}, ${shiftTimes(shift)}?`
  }

  return (
    <Dialog ref={dialog} title={title} small={askingToDelete} onClose={onClose}>
      {askingToDelete ? (
        <>
          {errorMessage}
          <div className="dialog-buttons">
            {/* The safe choice gets the focus */}
            <button type="button" className="btn btn-quiet" autoFocus onClick={() => setAskingToDelete(false)}>
              Keep shift
            </button>
            <button type="button" className="btn btn-danger" aria-disabled={busy} onClick={remove}>
              {spinner}
              {busy ? 'Deleting…' : 'Delete shift'}
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={save} noValidate>
          {shift?.alerts.length > 0 && (
            <div className="mb-4">
              <AlertBadges alerts={shift.alerts} showMessages />
            </div>
          )}
          {errorMessage}
          <div className="shift-fields">
            {shift ? (
              <p className="shift-fields-wide mb-0">
                <span className="form-label d-block">Employee</span>
                {shift.employeeName}
              </p>
            ) : (
              <div className="shift-fields-wide">
                <label className="form-label" htmlFor="employeeId">
                  Employee
                </label>
                <select
                  id="employeeId"
                  name="employeeId"
                  className="form-select"
                  value={values.employeeId}
                  onChange={change}
                  aria-invalid={Boolean(mistakes.employeeId)}
                  aria-describedby={mistakes.employeeId && 'employeeId-error'}
                >
                  <option value="">Choose a person</option>
                  {team.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
                <FieldError id="employeeId-error" message={mistakes.employeeId} />
              </div>
            )}
            {field('startDate', 'Start date', 'date')}
            {field('startTime', 'Start time', 'time')}
            {field('endDate', 'End date', 'date')}
            {field('endTime', 'End time', 'time')}
          </div>
          <p className="shift-length" role="status">
            {minutes > 0 && `Length: ${formatLength(minutes)}`}
          </p>
          <div className="dialog-buttons">
            {/* Not disabled while saving, because that would drop the keyboard focus */}
            <button type="submit" className="btn btn-primary" aria-disabled={busy}>
              {spinner}
              {busy ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => dialog.current.close()}>
              Cancel
            </button>
            {shift && (
              <button
                type="button"
                className="btn btn-delete"
                // After "Keep shift", the focus comes back to where it was
                autoFocus={askingToDelete === false}
                aria-disabled={busy}
                onClick={() => {
                  if (busy) return
                  setError(null)
                  setAskingToDelete(true)
                }}
              >
                <i className="bi bi-trash me-2" aria-hidden="true" />
                Delete
              </button>
            )}
          </div>
        </form>
      )}
    </Dialog>
  )
}
