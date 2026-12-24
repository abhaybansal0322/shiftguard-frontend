/** A button that shows a spinner while its work runs. The caller must ignore presses while it is busy. */
export default function BusyButton({ busy, busyText = 'Saving…', look = 'btn-primary', children, ...rest }) {
  return (
    // Not disabled while busy, because that would drop the keyboard focus
    <button type="button" {...rest} className={`btn ${look}`} aria-disabled={busy}>
      {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
      {busy ? busyText : children}
    </button>
  )
}
