import { useEffect, useState } from 'react'
import { getHealth } from '../api/health.js'

const STATUS = {
  UP: { word: 'Working', icon: 'bi-check-circle-fill', style: 'status-ok' },
  DOWN: { word: 'Not available', icon: 'bi-x-circle-fill', style: 'status-problem' },
  UNKNOWN: { word: 'Not known', icon: 'bi-question-circle-fill', style: 'status-unknown' },
}

function StatusRow({ label, status }) {
  const { word, icon, style } = STATUS[status]
  return (
    <li className="d-flex justify-content-between align-items-center py-2">
      <span>{label}</span>
      <span className={`status-badge ${style}`}>
        <i className={`bi ${icon} me-2`} aria-hidden="true" />
        {word}
      </span>
    </li>
  )
}

export default function WelcomePage() {
  // null while we wait for an answer
  const [health, setHealth] = useState(null)

  useEffect(() => {
    getHealth().then(setHealth)
  }, [])

  function tryAgain() {
    setHealth(null)
    getHealth().then(setHealth)
  }

  const hasProblem = health !== null && (health.app !== 'UP' || health.database !== 'UP')

  return (
    <main className="container py-5 text-center">
      <i className="bi bi-shield-check brand-icon" aria-hidden="true" />
      <h1 className="mt-2">ShiftGuard</h1>
      <p className="lead text-body-secondary mb-5">Making work easier for frontline workers</p>

      <section className="card status-card mx-auto text-start">
        <div className="card-body p-4" aria-live="polite">
          <h2 className="h5">System status</h2>
          {health === null ? (
            <p className="d-flex align-items-center mb-0 py-2">
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              Checking the connection…
            </p>
          ) : (
            <>
              <ul className="list-unstyled mb-0">
                <StatusRow label="Backend" status={health.app} />
                <StatusRow label="Database" status={health.database} />
              </ul>
              {hasProblem && (
                <>
                  <p className="mt-3">{health.message}</p>
                  <button type="button" className="btn btn-primary w-100" onClick={tryAgain}>
                    Try again
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
