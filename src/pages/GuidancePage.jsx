import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { askGuidance } from '../api/client.js'
import AskForSupport from '../components/AskForSupport.jsx'
import BusyButton from '../components/BusyButton.jsx'
import FieldError from '../components/FieldError.jsx'
import PhoneText from '../components/PhoneText.jsx'
import { EMERGENCY, SUGGESTED_QUESTIONS } from '../guidance.js'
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
      <h2 ref={heading} tabIndex={-1}>
        {isEmergency && <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />}
        {title}
      </h2>
      {type === 'GENERAL' && (
        <p className="fw-semibold mb-0">If you or someone else may be in danger, get help now.</p>
      )}
      {contacts.length > 0 && (
        <div className="call-buttons">
          {contacts.map(({ name, phone }) => (
            <a key={phone} href={`tel:${phone}`} className={`btn btn-lg ${isEmergency ? 'btn-danger' : 'btn-call'}`}>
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
      <p className="next-step">
        <PhoneText text={nextStep} />
      </p>
      {onAsk && !isEmergency && (
        <button type="button" className="btn btn-quiet mt-3" onClick={onAsk}>
          <i className="bi bi-chat-heart me-2" aria-hidden="true" />
          Ask for support
        </button>
      )}
      {type === 'TOPIC' && (
        <p className="small mt-3 mb-0">
          <PhoneText text="Is someone in danger? Call 112. For mental health support, call Tele MANAS on 14416." />
        </p>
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
  const askButton = useRef(null)
  const lastAsk = useRef(0)
  const support = useSupportDrafts()
  const isEmergency = answer?.type === 'EMERGENCY'

  function changeQuestion(text) {
    // Otherwise the text on screen could differ from the text that was sent
    if (busy) return
    setQuestion(text)
    setMistake(null)
    setError(null)
    // An old answer must not stay next to a new question. Only Ask replaces the emergency card.
    if (!isEmergency) setAnswer(null)
  }

  async function ask() {
    if (busy) return
    const thisAsk = ++lastAsk.current
    setAnswer(null)
    setMistake(null)
    setError(null)
    setBusy(true)
    try {
      const reply = await askGuidance(question.trim())
      if (thisAsk !== lastAsk.current) return
      setAnswer(reply)
    } catch (e) {
      if (thisAsk !== lastAsk.current) return
      // The backend checks the question, so the rules are not repeated here
      if (e.fields?.question) setMistake(e.fields.question)
      else setError(e.message)
      box.current?.focus()
    }
    setBusy(false)
  }

  /** Never waits for the backend, and a reply that is still on its way must not replace the card. */
  function helpNow() {
    lastAsk.current++
    setBusy(false)
    setMistake(null)
    setError(null)
    // A copy, so that a second press moves the focus to the card again
    setAnswer({ ...EMERGENCY })
  }

  return (
    <>
      <title>Guidance · ShiftGuard</title>
      <h1 className="mb-3">Guidance</h1>
      <button type="button" className="btn btn-danger btn-lg help-now" onClick={helpNow}>
        <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
        I need help now
        <span className="d-block fs-6 fw-normal" lang="hi">
          मुझे अभी मदद चाहिए
        </span>
      </button>
      {isEmergency && <Answer answer={answer} />}
      <div className="guidance">
        <p className="notice">
          <i className="bi bi-telephone" aria-hidden="true" />
          <PhoneText text="In danger right now? Call 112. For mental health support, call Tele MANAS on 14416." />
        </p>
        <p className="small">This is general guidance, not medical advice.</p>
        <section className="card question-card">
          <h2>Suggested questions</h2>
          <ul className="suggested-questions">
            {SUGGESTED_QUESTIONS[profile.role].map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => {
                    if (busy) return
                    changeQuestion(suggestion)
                    // Brings Ask on screen on a phone, and Enter then sends the question
                    askButton.current.focus()
                  }}
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              ask()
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
              onChange={(event) => changeQuestion(event.target.value)}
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
              <BusyButton
                ref={askButton}
                type="submit"
                busy={busy}
                busyText="Asking…"
                onKeyDown={(event) => {
                  // Enter held down on a suggested question repeats here, after the focus has moved
                  if (event.key === 'Enter' && event.repeat) event.preventDefault()
                }}
              >
                Ask
              </BusyButton>
            </div>
          </form>
        </section>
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
