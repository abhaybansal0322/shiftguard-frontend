import { useRef, useState } from 'react'
import { logHours } from '../api/client.js'
import { dateOf, dayText, shiftTimes } from '../dates.js'
import { shiftLength, toQuarters } from '../hours.js'
import Dialog from './Dialog.jsx'
import FieldError from './FieldError.jsx'

const WRONG_HOURS = 'Please enter whole hours, and no more than 24 hours in total.'

/**
 * Logs or corrects the hours of a shift that has ended. onGone runs when the manager has deleted the shift.
 * onClose runs whenever the dialog closes, which can be before a save has finished.
 */
export default function LogHoursForm({ shift, onSaved, onGone, onClose }) {
  const dialog = useRef(null)
  const [values, setValues] = useState(toQuarters(shift.actualHours ?? shift.plannedHours))
  const [mistake, setMistake] = useState(null)
  // The last error that is not about the hours
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  function change({ target: { name, value } }) {
    setValues({ ...values, [name]: value })
  }

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    function showMistake(message) {
      setMistake(message)
      form.elements.hours.focus()
    }

    setError(null)
    setMistake(null)
    const hours = Number(values.hours)
    const total = hours + Number(values.minutes) / 60
    if (values.hours === '' || !Number.isInteger(hours) || hours < 0 || total > 24) {
      showMistake(WRONG_HOURS)
      return
    }

    setBusy(true)
    try {
      await logHours(shift.id, total)
      onSaved()
      dialog.current?.close()
    } catch (e) {
      setBusy(false)
      if (e.fields?.actualHours) showMistake(e.fields.actualHours)
      else if (e.status === 404) {
        setError('Your manager has removed this shift, so hours cannot be logged for it.')
        onGone()
      } else setError(e.message)
    }
  }

  return (
    <Dialog ref={dialog} title={shift.actualHours === null ? 'Log hours' : 'Change logged hours'} onClose={onClose}>
      <form onSubmit={save} noValidate>
        {error && (
          <p className="notice notice-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            {error}
          </p>
        )}
        <p>
          <span className="form-label d-block">{dayText(dateOf(shift.startTime))}</span>
          {shiftTimes(shift)}, {shiftLength({ ...shift, actualHours: null })}
        </p>
        <fieldset className="mb-4">
          <legend className="fs-6">How long did you work?</legend>
          <div className="shift-fields">
            <div>
              <label className="form-label" htmlFor="hours">
                Hours
              </label>
              <input
                id="hours"
                name="hours"
                type="number"
                inputMode="numeric"
                min="0"
                max="24"
                className="form-control"
                value={values.hours}
                onChange={change}
                aria-invalid={Boolean(mistake)}
                aria-describedby={mistake ? 'hours-error' : undefined}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="minutes">
                Minutes
              </label>
              <select id="minutes" name="minutes" className="form-select" value={values.minutes} onChange={change}>
                {['00', '15', '30', '45'].map((minutes) => (
                  <option key={minutes}>{minutes}</option>
                ))}
              </select>
            </div>
          </div>
          <FieldError id="hours-error" message={mistake} />
        </fieldset>
        <div className="dialog-buttons">
          <button type="submit" className="btn btn-primary" aria-disabled={busy}>
            {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current.close()}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  )
}
