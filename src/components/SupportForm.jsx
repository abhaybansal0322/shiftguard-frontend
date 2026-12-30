import { useEffect, useRef } from 'react'
import { lengthHint } from '../support.js'
import BusyButton from './BusyButton.jsx'
import Dialog from './Dialog.jsx'
import FieldError from './FieldError.jsx'
import PhoneText from './PhoneText.jsx'

const URGENCIES = [
  ['LOW', 'Low', 'There is no rush'],
  ['MEDIUM', 'Medium', 'I would like help soon'],
  ['HIGH', 'High', 'I need help as soon as possible'],
]

/** Shows one draft of useSupportDrafts, and closes itself once the draft is sent. */
export default function SupportForm({ draft, managerName, onChange, onSend, onClose }) {
  const dialog = useRef(null)
  const form = useRef(null)
  const { message, urgency, status, mistakes, error } = draft
  const busy = status === 'sending'

  // Continue after the text that is already there
  useEffect(() => {
    const box = form.current?.elements.message
    box?.setSelectionRange(box.value.length, box.value.length)
  }, [])

  useEffect(() => {
    const wrong = ['message', 'urgency'].find((name) => mistakes[name])
    if (wrong) form.current.querySelector(`[name=${wrong}]`).focus()
  }, [mistakes])

  useEffect(() => {
    if (status === 'sent') dialog.current.close()
  }, [status])

  function change({ target: { name, value } }) {
    // Otherwise the text on screen could differ from the text that was sent
    if (!busy) onChange({ [name]: value })
  }

  if (!managerName) {
    return (
      <Dialog ref={dialog} title="Ask for support" small onClose={onClose}>
        <p>You do not have a line manager yet, so this request cannot be sent.</p>
        <div className="dialog-buttons">
          <button type="button" className="btn btn-quiet ms-auto" onClick={() => dialog.current.close()}>
            Close
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog ref={dialog} title="Ask for support" onClose={onClose}>
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onSend()
        }}
      >
        <p className="notice">
          <i className="bi bi-telephone" aria-hidden="true" />
          <PhoneText text="If you or someone else is in danger right now, do not wait for a reply. Call 112. For mental health support, call Tele MANAS on 14416." />
        </p>
        <div className="mb-4">
          <label className="form-label" htmlFor="message">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows="4"
            className="form-control"
            value={message}
            onChange={change}
            aria-invalid={Boolean(mistakes.message)}
            aria-describedby={`message-hint${mistakes.message ? ' message-error' : ''}`}
          />
          <p className="form-text mb-0" id="message-hint">
            {lengthHint(message)}
          </p>
          <FieldError id="message-error" message={mistakes.message} />
        </div>
        <fieldset className="mb-4" aria-describedby={mistakes.urgency && 'urgency-error'}>
          <legend className="form-label fs-6">How urgent is this?</legend>
          {URGENCIES.map(([value, word, meaning]) => (
            <label key={value} className="urgency-option">
              <input
                type="radio"
                name="urgency"
                value={value}
                className="form-check-input"
                checked={urgency === value}
                onChange={change}
              />
              <span>
                <span className="fw-semibold">{word}</span>
                <span className="d-block text-body-secondary">{meaning}</span>
              </span>
            </label>
          ))}
          <FieldError id="urgency-error" message={mistakes.urgency} />
        </fieldset>
        <p className="notice notice-private">
          <i className="bi bi-lock" aria-hidden="true" />
          <span>
            Only you and your line manager, {managerName}, can read this. You cannot edit or delete it after sending.
          </span>
        </p>
        {/* Next to Send, so it is on screen on a phone */}
        {error && (
          <p className="notice notice-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            {error}
          </p>
        )}
        <div className="dialog-buttons">
          <BusyButton type="submit" busy={busy} busyText="Sending…">
            Send
          </BusyButton>
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current.close()}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  )
}
