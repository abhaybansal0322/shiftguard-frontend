import SupportForm from './SupportForm.jsx'

/**
 * The open support form, and a notice for each send that has finished. support comes from useSupportDrafts.
 * children says where to follow a request that was sent.
 */
export default function AskForSupport({ support, managerName, children }) {
  const { drafts, openKey, open, close, update, dismiss, send } = support
  const finished = Object.entries(drafts).filter(([, { status }]) => status === 'sent' || status === 'failed')
  return (
    <>
      {/* Always on the page, so that screen readers notice when the text changes */}
      <div className="support-notices" role="status">
        {finished.map(([key, { status, error }]) => (
          <div key={key} className={`notice ${status === 'sent' ? 'notice-success' : 'notice-error'}`}>
            <i className={`bi ${status === 'sent' ? 'bi-check-circle' : 'bi-exclamation-circle'}`} aria-hidden="true" />
            {status === 'sent' ? (
              <span>
                Sent to {managerName.split(' ')[0]}. {children}
              </span>
            ) : (
              <span>
                {error ?? 'Your request was not sent. Please check your message.'}
                <button type="button" className="btn btn-sm btn-quiet d-block mt-2" onClick={() => open(key)}>
                  Open your message
                </button>
              </span>
            )}
            <button type="button" className="btn ms-auto" aria-label="Close this notice" onClick={() => dismiss(key)}>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      {openKey !== null && (
        <SupportForm
          key={openKey}
          draft={drafts[openKey]}
          managerName={managerName}
          onChange={(changes) => update(openKey, changes)}
          onSend={() => send(openKey)}
          onClose={close}
        />
      )}
    </>
  )
}
