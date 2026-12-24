import { useState } from 'react'
import { changeAlertLimits, getAlertLimits } from '../api/client.js'
import FieldError from '../components/FieldError.jsx'
import LoadError from '../components/LoadError.jsx'
import Placeholder from '../components/Placeholder.jsx'
import { dateOf, longDate, timeOf } from '../dates.js'
import useLoad from '../useLoad.js'

// The names match the fields in the API and in its errors
const FIELDS = [
  { name: 'maxWeeklyHours', label: 'Most hours in a week', min: 1, max: 168 },
  { name: 'minRestHours', label: 'Least hours of rest between shifts', min: 0, max: 24 },
]

function LimitsForm({ limits }) {
  const [saved, setSaved] = useState(limits)
  const [values, setValues] = useState({
    maxWeeklyHours: String(limits.maxWeeklyHours),
    minRestHours: String(limits.minRestHours),
  })
  const [mistakes, setMistakes] = useState({})
  // The last error that is not about a single field
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('idle')
  const busy = status === 'saving'

  async function save(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setError(null)
    setMistakes({})
    setStatus('saving')
    try {
      // The backend checks the ranges and names the field, so the rules are not repeated here
      const toNumber = (text) => (text === '' ? null : Number(text))
      setSaved(
        await changeAlertLimits({
          maxWeeklyHours: toNumber(values.maxWeeklyHours),
          minRestHours: toNumber(values.minRestHours),
        }),
      )
      setStatus('saved')
    } catch (e) {
      setStatus('idle')
      const wrong = FIELDS.find(({ name }) => e.fields?.[name])
      if (wrong) {
        setMistakes(e.fields)
        form.elements[wrong.name].focus()
      } else {
        setError(e.message)
      }
    }
  }

  return (
    <form className="card limits-card" onSubmit={save} noValidate>
      <div role="status">
        {status === 'saved' && (
          <p className="notice notice-success">
            <i className="bi bi-check-circle" aria-hidden="true" />
            Limits saved.
          </p>
        )}
      </div>
      {error && (
        <p className="notice notice-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          {error}
        </p>
      )}
      {FIELDS.map(({ name, label, min, max }) => (
        <div key={name} className="mb-4">
          <label className="form-label" htmlFor={name}>
            {label}
          </label>
          <div className="limits-input">
            <input
              id={name}
              name={name}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step="0.1"
              className="form-control"
              value={values[name]}
              onChange={(event) => {
                // Otherwise "Limits saved." could show next to a number that was not sent
                if (busy) return
                setValues({ ...values, [name]: event.target.value })
                setStatus('idle')
              }}
              aria-invalid={Boolean(mistakes[name])}
              aria-describedby={`${name}-range${mistakes[name] ? ` ${name}-error` : ''}`}
            />
            <span>hours</span>
          </div>
          <p className="form-text mb-0" id={`${name}-range`}>
            From {min} to {max} hours
          </p>
          <FieldError id={`${name}-error`} message={mistakes[name]} />
        </div>
      ))}
      <p>These limits apply to everyone, straight away.</p>
      <p className="text-body-secondary">
        {saved.updatedAt
          ? `Last changed by ${saved.updatedBy} on ${longDate(dateOf(saved.updatedAt))} at ${timeOf(saved.updatedAt)}`
          : 'These are the starting limits.'}
      </p>
      <div className="dialog-buttons">
        <button type="submit" className="btn btn-primary" aria-disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}

export default function AlertLimitsPage() {
  const { data: limits, error, reload } = useLoad(getAlertLimits, 'alert-limits')
  return (
    <>
      <title>Alert limits · ShiftGuard</title>
      <h1 className="h3 mb-4">Alert limits</h1>
      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {limits && <LimitsForm limits={limits} />}
      {!limits && !error && (
        <div className="card limits-card">
          <p className="visually-hidden" role="status">
            Loading limits…
          </p>
          <Placeholder />
        </div>
      )}
    </>
  )
}
