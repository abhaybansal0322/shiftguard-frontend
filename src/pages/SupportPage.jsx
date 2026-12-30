import { Link } from 'react-router'
import { getSupportRequests } from '../api/client.js'
import AskForSupport from '../components/AskForSupport.jsx'
import Badge from '../components/Badge.jsx'
import EmptyCard from '../components/EmptyCard.jsx'
import LoadError from '../components/LoadError.jsx'
import Placeholder from '../components/Placeholder.jsx'
import { dateAndTime } from '../dates.js'
import useLoad from '../useLoad.js'
import useSupportDrafts from '../useSupportDrafts.js'

/** Without requests, it is loading. Managers see names and never the messages, because others may see the screen. */
function RequestList({ requests, isManager, isResolved }) {
  if (!requests) {
    return (
      <div className="request-list">
        <p className="visually-hidden" role="status">
          Loading requests…
        </p>
        <Placeholder />
        <Placeholder />
      </div>
    )
  }
  return (
    <ul className={`request-list ${isResolved ? 'is-resolved' : ''}`}>
      {requests.map(({ id, employeeName, status, urgency, createdAt, message }) => (
        <li key={id}>
          <Link to={`/support/${id}`} className="card request-row">
            {isManager && <span className="fw-semibold">{employeeName}</span>}
            <span className="request-badges">
              <Badge type={status} />
              {isManager && <Badge type={urgency} look={isResolved ? 'badge-plain' : undefined} />}
            </span>
            {!isManager && <span className="request-preview">{message}</span>}
            <span className="request-sent">
              Sent {dateAndTime(createdAt)}
              {/* Down here, so that a red badge does not draw the eye before the status */}
              {!isManager && <Badge type={urgency} />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function ManagerSupport() {
  const { data: requests, error, reload } = useLoad(getSupportRequests, 'support')
  const toHandle = requests?.filter(({ status }) => status !== 'RESOLVED')
  const resolved = requests?.filter(({ status }) => status === 'RESOLVED')
  return (
    <>
      <h1 className="mb-4">Support</h1>
      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {requests?.length === 0 && (
        <EmptyCard icon="bi-chat-heart" heading="No one has asked for support.">
          When someone in your team does, it will show here.
        </EmptyCard>
      )}
      {(requests ? requests.length > 0 : !error) && (
        <>
          <h2>To handle</h2>
          {toHandle?.length === 0 ? (
            <p className="text-body-secondary mb-4">Nothing to handle right now.</p>
          ) : (
            <RequestList requests={toHandle} isManager />
          )}
        </>
      )}
      {resolved?.length > 0 && (
        <>
          <h2 className="text-body-secondary">Resolved</h2>
          <RequestList requests={resolved} isManager isResolved />
        </>
      )}
    </>
  )
}

function EmployeeSupport({ managerName }) {
  const { data: requests, error, reload } = useLoad(getSupportRequests, 'support')
  const support = useSupportDrafts(reload)
  return (
    <>
      <div className="page-heading">
        <h1 className="mb-0">Support</h1>
        <button type="button" className="btn btn-primary" onClick={() => support.open('new')}>
          <i className="bi bi-chat-heart me-2" aria-hidden="true" />
          Ask for support
        </button>
      </div>
      <AskForSupport support={support} managerName={managerName}>
        You can follow it on this page.
      </AskForSupport>
      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {requests?.length === 0 && (
        <EmptyCard icon="bi-chat-heart" heading="You have not asked for support yet.">
          If something at work feels like too much, your line manager is here to help.
        </EmptyCard>
      )}
      {(requests ? requests.length > 0 : !error) && <RequestList requests={requests} />}
    </>
  )
}

export default function SupportPage({ profile }) {
  return (
    <>
      <title>Support · ShiftGuard</title>
      {profile.role === 'MANAGER' ? <ManagerSupport /> : <EmployeeSupport managerName={profile.managerName} />}
    </>
  )
}
