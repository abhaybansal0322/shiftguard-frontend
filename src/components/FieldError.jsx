export default function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="field-error">
      <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
      {message}
    </p>
  )
}
