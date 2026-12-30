import { dateOf, formatLength, getNow, relativeDay, shiftTimes } from '../dates.js'
import { hoursText, roundHours } from '../hours.js'
import AlertBadges from './AlertBadges.jsx'
import Placeholder from './Placeholder.jsx'
import SupportButton from './SupportButton.jsx'

/** The current or next shift, then the hours this week. Without a week, it is loading. */
export default function MyWeekCard({ week, onAsk }) {
  const next = week?.nextShift
  const hasStarted = next && next.startTime <= getNow()
  const over = week ? week.hoursThisWeek - week.maxWeeklyHours : 0
  return (
    <div className="my-week">
      <section className={`card ${next || !week ? 'next-shift' : ''} ${week ? '' : 'is-loading'}`}>
        <h2>{hasStarted ? 'Current shift' : 'Next shift'}</h2>
        {!week && <Placeholder />}
        {week && !next && <p className="mb-0">Nothing planned yet. Enjoy your time off.</p>}
        {next && (
          <>
            <p className="next-shift-day">{hasStarted ? 'Happening now' : relativeDay(dateOf(next.startTime))}</p>
            {/* The space that never breaks keeps "ends Wed" in one piece on a phone */}
            <p className="next-shift-time">{shiftTimes(next).replace('ends ', 'ends\u00a0')}</p>
            {week.restBeforeNextShift !== null && (
              <p className="text-body-secondary mb-0">
                {formatLength(Math.floor(week.restBeforeNextShift * 60 + 1e-6))} of rest before it
              </p>
            )}
            <AlertBadges alerts={next.alerts} showMessages />
            <SupportButton shift={next} onAsk={onAsk} look="btn-primary mt-3" />
          </>
        )}
      </section>
      <section className="card">
        <h2>Hours this week</h2>
        {!week && <Placeholder />}
        {week && (
          <>
            <p className="week-hours">
              {roundHours(week.hoursThisWeek)} of {hoursText(week.maxWeeklyHours)}
            </p>
            {/* The text says the same, so screen readers skip the bar */}
            <div className={`hours-bar ${over > 0 ? 'is-over' : ''}`} aria-hidden="true">
              <div style={{ width: `${Math.min(100, (week.hoursThisWeek / week.maxWeeklyHours) * 100)}%` }} />
            </div>
            {over > 0 && (
              <p className="hours-over">
                <i className="bi bi-clock-history me-2" aria-hidden="true" />
                {hoursText(over)} over the limit
              </p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
