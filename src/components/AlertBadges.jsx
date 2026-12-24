import Badge from './Badge.jsx'

/** One badge per alert, and nothing for a normal shift. Only spans, so it can sit inside a button. */
export default function AlertBadges({ alerts, showMessages }) {
  if (alerts.length === 0) return null
  return (
    <span className="alert-badges">
      {alerts.map(({ type, message }) => (
        <span key={type} className="alert-line">
          <Badge type={type} />
          {showMessages && <span>{message}</span>}
        </span>
      ))}
    </span>
  )
}
