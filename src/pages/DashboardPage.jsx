import { Link } from 'react-router'
import { getTeamDashboard } from '../api/client.js'
import Badge from '../components/Badge.jsx'
import EmptyCard from '../components/EmptyCard.jsx'
import Initials from '../components/Initials.jsx'
import LoadError from '../components/LoadError.jsx'
import Placeholder from '../components/Placeholder.jsx'
import { getNow, getToday, mondayOf, shortDate, timeOf, weekTitle } from '../dates.js'
import { hoursText, roundHours } from '../hours.js'
import useLoad from '../useLoad.js'

const load = async () => ({ ...(await getTeamDashboard()), loadedAt: getNow() })

/** Badge types and their numbers. */
const toList = ({ overtime, shortRest, overlap }) => [
  ['OVERTIME', overtime],
  ['SHORT_REST', shortRest],
  ['OVERLAP', overlap],
]

/** Without a team, it is loading. */
function Totals({ team }) {
  const alerts = team && toList(team.alertCounts)
  const figures = [
    ['Employees', team?.employeeCount],
    ['Shifts this week', team?.shiftCount],
    ['Hours this week', team && roundHours(team.totalHours)],
  ]
  return (
    <dl className="dashboard-totals">
      <div className="card dashboard-alerts">
        <dt>Alerts this week</dt>
        <dd>
          {!alerts && <Placeholder />}
          {alerts?.every(([, count]) => count === 0) && 'No alerts this week.'}
          {alerts?.some(([, count]) => count > 0) && (
            <ul className="alert-counts">
              {alerts.map(([type, count]) => (
                <li key={type} className={count === 0 ? 'is-zero' : undefined}>
                  <Badge type={type} /> <strong>{count}</strong>
                </li>
              ))}
            </ul>
          )}
        </dd>
      </div>
      {figures.map(([label, figure]) => (
        <div key={label} className="card">
          <dt>{label}</dt>
          <dd className="dashboard-figure">{figure ?? <Placeholder />}</dd>
        </div>
      ))}
    </dl>
  )
}

function WeeklyHours({ weeks, thisWeek }) {
  const most = Math.max(...weeks.map((week) => week.totalHours))
  return (
    <section className="card dashboard-section">
      <h2>Team hours, last 6 weeks</h2>
      <ol className="week-bars">
        {weeks.map(({ weekStart, totalHours }) => (
          <li key={weekStart}>
            <span>{weekStart === thisWeek ? 'This week' : `Week of ${shortDate(weekStart)}`}</span>
            {/* The text says the same, so screen readers skip the bar */}
            <span className="week-bar" aria-hidden="true">
              <span style={{ width: `${most && (totalHours / most) * 100}%` }} />
            </span>
            <strong>{hoursText(totalHours)}</strong>
          </li>
        ))}
      </ol>
      <p className="text-body-secondary mb-0">This week includes planned hours.</p>
    </section>
  )
}

function EmployeeLink({ employee, week }) {
  return (
    <Link className="text-link" to={`/team-shifts?week=${week}&person=${employee.id}`}>
      {employee.name}
    </Link>
  )
}

function EmployeeAlerts({ counts }) {
  const alerts = toList(counts).filter(([, count]) => count > 0)
  if (alerts.length === 0) return <span className="visually-hidden">No alerts</span>
  return (
    <span className="request-badges">
      {alerts.map(([type, count]) => (
        <Badge key={type} type={type} count={count} />
      ))}
    </span>
  )
}

function Employees({ employees, week }) {
  return (
    <section className="dashboard-people">
      <h2 id="your-team">Your team</h2>
      {/* Wide screens */}
      <div className="card d-none d-lg-block">
        <table className="dashboard-team" aria-labelledby="your-team">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Job role</th>
              <th scope="col">Hours this week</th>
              <th scope="col">Alerts</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <th scope="row">
                  <span className="d-flex align-items-center gap-3">
                    <Initials name={employee.name} small />
                    <EmployeeLink employee={employee} week={week} />
                  </span>
                </th>
                <td>{employee.jobRole}</td>
                <td>{roundHours(employee.hoursThisWeek)}</td>
                <td>
                  <EmployeeAlerts counts={employee.alertCounts} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones and tablets */}
      <ul className="request-list d-lg-none">
        {employees.map((employee) => (
          <li key={employee.id} className="card dashboard-person">
            <Initials name={employee.name} small />
            <div>
              <EmployeeLink employee={employee} week={week} />
              <span className="team-detail">{employee.jobRole}</span>
              <span className="d-block my-2">Hours this week: {roundHours(employee.hoursThisWeek)}</span>
              <EmployeeAlerts counts={employee.alertCounts} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function DashboardPage() {
  const { data: team, error, reload } = useLoad(load, 'dashboard')
  const isEmpty = team?.employeeCount === 0
  return (
    <>
      <title>Dashboard · ShiftGuard</title>
      <div className="page-heading dashboard-heading">
        <div>
          <h1 className="mb-2">Dashboard</h1>
          <p className="week-title">{weekTitle(team?.weekStart ?? mondayOf(getToday()))}</p>
        </div>
        {team && (
          <button type="button" className="btn btn-quiet" onClick={reload}>
            <i className="bi bi-arrow-clockwise me-2" aria-hidden="true" />
            Refresh
          </button>
        )}
      </div>

      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {/* Always on the page, so that screen readers notice when the text changes */}
      <p className={team ? 'text-body-secondary' : 'visually-hidden'} role="status">
        {team && `Updated at ${timeOf(team.loadedAt)}`}
        {!team && !error && 'Loading dashboard…'}
      </p>

      {isEmpty && (
        <EmptyCard icon="bi-people" heading="No one is in your team yet">
          People will show here once you are their line manager.
        </EmptyCard>
      )}
      {!isEmpty && (team || !error) && <Totals team={team} />}
      {!isEmpty && team && (
        <>
          <Employees employees={team.employees} week={team.weekStart} />
          <WeeklyHours weeks={team.weeks} thisWeek={team.weekStart} />
        </>
      )}
    </>
  )
}
