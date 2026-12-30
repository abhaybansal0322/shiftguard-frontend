import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { changeSupportStatus, getSupportRequest } from '../api/client.js'
import Badge from '../components/Badge.jsx'
import BusyButton from '../components/BusyButton.jsx'
import Dialog from '../components/Dialog.jsx'
import LoadError from '../components/LoadError.jsx'
import MessageCard from '../components/MessageCard.jsx'
import Placeholder from '../components/Placeholder.jsx'
import { dateAndTime } from '../dates.js'
import useLoad from '../useLoad.js'

function ResolveQuestion({ onResolve, onClose }) {
  const dialog = useRef(null)
  return (
    <Dialog ref={dialog} title="Mark this request as resolved?" small onClose={onClose}>
      <p>This cannot be undone.</p>
      <div className="dialog-buttons">
        {/* The safe choice comes first, so it gets the focus */}
        <button type="button" className="btn btn-quiet flex-fill" onClick={() => dialog.current.close()}>
          Keep in progress
        </button>
        <button
          type="button"
          className="btn btn-primary flex-fill w-auto"
          onClick={() => {
            dialog.current.close()
            onResolve()
          }}
        >
          Mark as resolved
        </button>
      </div>
    </Dialog>
  )
}

function RequestDetails({ id, isManager, backLink }) {
  const { data: request, error, reload, replace } = useLoad(getSupportRequest, id)
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  // What the last status change led to
  const [message, setMessage] = useState(null)
  const heading = useRef(null)

  async function changeStatus(status) {
    if (busy) return
    setBusy(true)
    setMessage(null)
    try {
      replace(await changeSupportStatus(id, status))
      const text = status === 'RESOLVED' ? 'Marked as resolved.' : 'You are now working on this.'
      setMessage({ text, look: 'notice-success', icon: 'bi-check-circle' })
      // The button is gone now, so the focus needs another place
      if (status === 'RESOLVED') heading.current?.focus()
    } catch (e) {
      const text = e.status === 409 ? 'This request was already updated.' : e.message
      setMessage({ text, look: e.status === 409 ? '' : 'notice-error', icon: 'bi-info-circle' })
      // Someone else changed it, or this manager may no longer open it
      if ([403, 404, 409].includes(e.status)) {
        heading.current?.focus()
        reload()
      }
    }
    setBusy(false)
  }

  // Before the details, so that a request that may no longer be opened leaves the screen
  if (error?.status === 403) {
    return (
      <MessageCard title="Access restricted" heading="Access restricted" icon="bi-lock">
        <p>Only the person who sent this request and their line manager can open it.</p>
        {backLink}
      </MessageCard>
    )
  }
  // 400 is a number that is too long to be an id
  if (error?.status === 404 || error?.status === 400) return <NotFound backLink={backLink} />

  return (
    <>
      <title>Support request · ShiftGuard</title>
      <Link to="/support" className="text-link mb-2">
        <i className="bi bi-arrow-left me-2" aria-hidden="true" />
        Back to Support
      </Link>
      <h1 className="mb-4" ref={heading} tabIndex={-1}>
        Support request
      </h1>
      {/* Always on the page, so that screen readers notice when the text changes */}
      <div className="request-card" role="status">
        {message && (
          <p className={`notice ${message.look}`}>
            <i className={`bi ${message.icon}`} aria-hidden="true" />
            {message.text}
          </p>
        )}
        {!request && !error && <span className="visually-hidden">Loading request…</span>}
      </div>
      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {!request && !error && <Placeholder />}
      {request && (
        <section className="card request-card p-4">
          <h2>{request.employeeName}</h2>
          <p className="request-badges">
            <Badge type={request.status} />
            <Badge type={request.urgency} />
          </p>
          <dl className="profile-details">
            <div>
              <dt>Message</dt>
              <dd className="request-message">{request.message}</dd>
            </div>
          </dl>
          {isManager && (
            <Link to={`/team-shifts?person=${request.employeeId}`} className="text-link align-self-start mt-2">
              See {request.employeeName.split(' ')[0]}’s shifts
            </Link>
          )}
          {isManager && request.status !== 'RESOLVED' && (
            <div className="dialog-buttons mt-3">
              <BusyButton
                busy={busy}
                onClick={() => {
                  if (request.status === 'OPEN') changeStatus('IN_PROGRESS')
                  else if (!busy) setAsking(true)
                }}
              >
                {request.status === 'OPEN' ? 'Start working on this' : 'Mark as resolved'}
              </BusyButton>
            </div>
          )}
          <dl className="request-dates">
            <div>
              <dt>Sent</dt>
              <dd>{dateAndTime(request.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{dateAndTime(request.updatedAt)}</dd>
            </div>
          </dl>
        </section>
      )}
      {asking && <ResolveQuestion onResolve={() => changeStatus('RESOLVED')} onClose={() => setAsking(false)} />}
    </>
  )
}

function NotFound({ backLink }) {
  return (
    <MessageCard title="Request not found" heading="Request not found" icon="bi-search">
      <p>The address may be wrong.</p>
      {backLink}
    </MessageCard>
  )
}

/** backLink is for the cards that replace the page. An admin has no Support page to go back to. */
export default function SupportRequestPage({ isManager, backLink }) {
  const { id } = useParams()
  // Anything else, such as ..%2Fme, could reach another part of the API
  if (!/^\d+$/.test(id)) return <NotFound backLink={backLink} />
  return <RequestDetails key={id} id={id} isManager={isManager} backLink={backLink} />
}
