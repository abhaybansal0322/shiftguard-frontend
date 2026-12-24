export default function LoadError({ message, onTryAgain }) {
  return (
    <div className="notice notice-error" role="alert">
      <i className="bi bi-exclamation-circle" aria-hidden="true" />
      <span>{message}</span>
      <button type="button" className="btn btn-sm btn-quiet ms-auto" onClick={onTryAgain}>
        Try again
      </button>
    </div>
  )
}
