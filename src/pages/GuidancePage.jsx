import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { askGuidance } from '../api/client.js'
import AskForSupport from '../components/AskForSupport.jsx'
import BusyButton from '../components/BusyButton.jsx'
import FieldError from '../components/FieldError.jsx'
import PhoneText from '../components/PhoneText.jsx'
import { SUGGESTED_QUESTIONS } from '../guidance.js'
import { lengthHint } from '../support.js'
import useSupportDrafts from '../useSupportDrafts.js'

const MAX_LENGTH = 500

/** Takes the focus, so that keyboard and screen reader users land on the answer. onAsk is only for employees. */
function Answer({ answer, onAsk }) {
  const { type, title, tips, nextStep, contacts } = answer
  const isEmergency = type === 'EMERGENCY'
  const heading = useRef(null)
  useEffect(() => heading.current.focus(), [answer])

  return (
    <section className={`card guidance-card ${isEmergency ? 'guidance-emergency' : ''}`}>
      <h2 className="h4" ref={heading} tabIndex={-1}>
        {isEmergency && <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />}
        {title}
      </h2>
      {isEmergency && (
        <div className="call-buttons">
          {contacts.map(({ name, phone }) => (
            <a key={phone} href={`tel:${phone}`} className="btn btn-danger btn-lg">
              <i className="bi bi-telephone-fill me-2" aria-hidden="true" />
              Call {phone}{' '}
              <span className="d-block fs-6 fw-normal">{name}</span>
            </a>
          ))}
        </div>
      )}
      <ul>
        {tips.map((tip) => (
          <li key={tip}>
            <PhoneText text={tip} />
          </li>
        ))}
      </ul>
      <p className="fw-semibold mb-0">
        <PhoneText text={nextStep} />
      </p>
      {onAsk && !isEmergency && (
        <button type="button" className="btn btn-quiet mt-3" onClick={onAsk}>
          <i className="bi bi-chat-heart me-2" aria-hidden="true" />
          Ask for support
        </button>
      )}
    </section>
  )
}

/** The question and the answer stay in memory only, so leaving the page clears them. */
export default function GuidancePage({ profile }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)
  const [busy, setBusy] = useState(false)
  const [mistake, setMistake] = useState(null)
  // The last error that is not about the question
  const [error, setError] = useState(null)
  const box = useRef(null)
  const support = useSupportDrafts()
  const isEmergency = answer?.type === 'EMERGENCY'

  async function ask(text) {
    if (busy) return
    setQuestion(text)
    setAnswer(null)
    setMistake(null)
    setError(null)
    setBusy(true)
    try {
      setAnswer(await askGuidance(text.trim()))
    } catch (e) {
      // The backend checks the question, so the rules are not repeated here
      if (e.fields?.question) setMistake(e.fields.question)
      else setError(e.message)
      box.current?.focus()
    }
    setBusy(false)
  }

  return (
    <>
      <title>Guidance · ShiftGuard</title>
      <h1 className="h3 mb-4">Guidance</h1>
      {isEmergency && <Answer answer={answer} />}
      <div className="guidance">
        <p className="notice">
          <i className="bi bi-telephone" aria-hidden="true" />
          <PhoneText text="In danger right now? Call 112. For mental health support, call Tele MANAS on 14416." />
        </p>
        <p>This is general guidance, not medical advice.</p>
        <h2 className="h5">Suggested questions</h2>
        <ul className="suggested-questions">
          {SUGGESTED_QUESTIONS[profile.role].map((suggestion) => (
            <li key={suggestion}>
              <button type="button" className="btn btn-quiet" onClick={() => ask(suggestion)}>
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            ask(question)
          }}
        >
          <label className="form-label" htmlFor="question">
            Your question
          </label>
          {/* No maxLength, because cutting a pasted text could hide a message about danger from the backend */}
          <textarea
            id="question"
            ref={box}
            rows="3"
            className="form-control"
            autoComplete="off"
            value={question}
            onChange={(event) => {
              // Otherwise the text on screen could differ from the text that was sent
              if (!busy) setQuestion(event.target.value)
            }}
            aria-invalid={Boolean(mistake)}
            aria-describedby={`question-hint question-length${mistake ? ' question-error' : ''}`}
          />
          <p className="form-text mb-0" id="question-hint">
            Please do not type names or personal details.
          </p>
          <p className="form-text mb-0" id="question-length">
            {lengthHint(question, MAX_LENGTH)}
          </p>
          <FieldError id="question-error" message={mistake} />
          {error && (
            <p className="notice notice-error mt-3 mb-0" role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              {error} Your question is still here, so you can try again.
            </p>
          )}
          <div className="dialog-buttons mt-3">
            <BusyButton type="submit" busy={busy} busyText="Asking…">
              Ask
            </BusyButton>
          </div>
        </form>
      </div>
      {answer && !isEmergency && (
        // Starts empty. Never copy the question into the request, because the line manager would read it.
        <Answer answer={answer} onAsk={profile.role === 'EMPLOYEE' ? () => support.open('new') : null} />
      )}
      <AskForSupport support={support} managerName={profile.managerName}>
        You can follow it on your <Link to="/support">Support page</Link>.
      </AskForSupport>
    </>
  )
}
