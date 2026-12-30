// The keys are the values that the API sends
const BADGES = {
  OVERLAP: { word: 'Overlap', icon: 'bi-intersect', look: 'badge-red' },
  SHORT_REST: { word: 'Short rest', icon: 'bi-moon', look: 'badge-red' },
  OVERTIME: { word: 'Overtime', icon: 'bi-clock-history', look: 'badge-amber' },

  OPEN: { word: 'Open', icon: 'bi-circle', look: 'badge-blue' },
  IN_PROGRESS: { word: 'In progress', icon: 'bi-hourglass-split', look: 'badge-purple' },
  RESOLVED: { word: 'Resolved', icon: 'bi-check-circle', look: 'badge-green' },

  HIGH: { word: 'High urgency', icon: 'bi-exclamation-triangle', look: 'badge-red' },
  MEDIUM: { word: 'Medium urgency', icon: 'bi-dash-circle', look: 'badge-amber' },
  LOW: { word: 'Low urgency', icon: 'bi-arrow-down-circle', look: 'badge-plain' },
}

/** An alert, a support status or an urgency. Always an icon and a word, never only a colour. Shows a count above 1. */
export default function Badge({ type, count = 1, look = BADGES[type].look }) {
  const { word, icon } = BADGES[type]
  return (
    <span className={`sg-badge ${look}`}>
      <i className={`bi ${icon}`} aria-hidden="true" />
      {word}
      {count > 1 && ` × ${count}`}
    </span>
  )
}
