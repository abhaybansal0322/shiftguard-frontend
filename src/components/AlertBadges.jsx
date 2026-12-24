const BADGES = {
  OVERLAP: { word: 'Overlap', icon: 'bi-intersect', look: 'alert-rest' },
  SHORT_REST: { word: 'Short rest', icon: 'bi-moon', look: 'alert-rest' },
  OVERTIME: { word: 'Overtime', icon: 'bi-clock-history', look: 'alert-overtime' },
}

/** One badge per alert, and nothing for a normal shift. Only spans, so it can sit inside a button. */
export default function AlertBadges({ alerts, showMessages }) {
  if (alerts.length === 0) return null
  return (
    <span className="alert-badges">
      {alerts.map(({ type, message }) => (
        <span key={type} className="alert-line">
          <span className={`alert-badge ${BADGES[type].look}`}>
            <i className={`bi ${BADGES[type].icon}`} aria-hidden="true" />
            {BADGES[type].word}
          </span>
          {showMessages && <span>{message}</span>}
        </span>
      ))}
    </span>
  )
}
