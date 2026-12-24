import { useRef, useState } from 'react'
import { getShifts, getTeam } from '../api/client.js'
import DayCards from '../components/DayCards.jsx'
import DayLabel from '../components/DayLabel.jsx'
import EmptyCard from '../components/EmptyCard.jsx'
import Initials from '../components/Initials.jsx'
import LoadError from '../components/LoadError.jsx'
import LockedShift from '../components/LockedShift.jsx'
import Placeholder from '../components/Placeholder.jsx'
import ShiftBlock from '../components/ShiftBlock.jsx'
import ShiftForm from '../components/ShiftForm.jsx'
import WeekNav from '../components/WeekNav.jsx'
import { addDays, dateOf, daysOfWeek, getToday, mondayOf } from '../dates.js'
import { totalHours } from '../hours.js'
import { datesToCheck, describeAlerts } from '../savedMessage.js'
import useLoad from '../useLoad.js'
import useWeek from '../useWeek.js'

const loadWeek = (monday) => getShifts(monday, addDays(monday, 6))

const MESSAGES = {
  saved: { text: 'Shift saved.', look: 'notice-success', icon: 'bi-check-circle' },
  deleted: { text: 'Shift deleted.', look: 'notice-success', icon: 'bi-check-circle' },
  locked: { text: 'Hours are already logged for that shift, so nothing was changed.', look: '', icon: 'bi-lock' },
  gone: { text: 'That shift had already been deleted, so nothing was changed.', look: '', icon: 'bi-info-circle' },
}

async function checkAlerts({ employeeId, employeeName, startTime }) {
  const shifts = await getShifts(...datesToCheck(startTime), employeeId)
  const { text, lines } = describeAlerts(employeeName, shifts)
  return lines.length > 0 ? { text, lines, look: '', icon: 'bi-info-circle' } : { ...MESSAGES.saved, text }
}

export default function TeamShiftsPage() {
  const [monday, goToWeekOf, askedPerson] = useWeek()
  const team = useLoad(getTeam, 'team')
  const week = useLoad(loadWeek, monday)
  // null, or { shift } to open one, or {} to add one
  const [form, setForm] = useState(null)
  const [message, setMessage] = useState(null)
  const addButton = useRef(null)

  const today = getToday()
  const days = daysOfWeek(monday)
  const error = team.error ?? week.error
  // The address can name someone who is not in the team, which means everyone
  const personId = team.data?.some((person) => String(person.id) === askedPerson) ? askedPerson : ''
  const people = team.data?.filter((person) => !personId || person.id === Number(personId))
  // Only once the team is here, so that a link to one person never shows everyone first
  const shifts = team.data && week.data?.filter((shift) => !personId || shift.employeeId === Number(personId))
  const isLocked = form?.shift && form.shift.actualHours !== null
  const on = (date) => (shift) => dateOf(shift.startTime) === date

  function openForm(shift) {
    setMessage(null)
    setForm({ shift })
  }

  function showResult(result, savedShift) {
    // A new object each time, so that a late check can tell whether its own message is still on screen
    const first = { ...MESSAGES[result] }
    setMessage(first)
    // The shift that was opened may have moved or gone, so the focus goes to a button that is always there
    addButton.current?.focus()
    if (savedShift) {
      goToWeekOf(dateOf(savedShift.startTime), savedShift.employeeId === Number(personId) ? personId : '')
      checkAlerts(savedShift).then(
        (checked) => setMessage((current) => (current === first ? checked : current)),
        () => {}, // Keep "Shift saved." and say nothing about alerts
      )
    }
    week.reload()
  }

  function tryAgain() {
    if (team.error) team.reload()
    if (week.error) week.reload()
  }

  let content
  if (error && !(team.data && week.data)) {
    content = null
  } else if (team.data?.length === 0) {
    content = (
      <EmptyCard icon="bi-people" heading="No one is in your team yet">
        People will show here once you are their line manager.
      </EmptyCard>
    )
  } else {
    content = (
      <>
        {(!people || !shifts) && (
          <p className="visually-hidden" role="status">
            Loading shifts…
          </p>
        )}

        {/* Wide screens: one row per person */}
        <div className="card d-none d-xl-block">
          <table className="team-grid">
            <thead>
              <tr>
                <th scope="col">Employee</th>
                {days.map((date) => (
                  <th key={date} scope="col" className={date === today ? 'is-today' : undefined}>
                    <DayLabel date={date} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(people ?? [{ id: 1 }, { id: 2 }]).map(({ id, name, jobRole }) => {
                const own = shifts?.filter((shift) => shift.employeeId === id)
                return (
                  <tr key={id}>
                    <th scope="row">
                      {name ? (
                        <div className="team-person">
                          <Initials name={name} small />
                          <div>
                            <span className="d-block">{name}</span>
                            <span className="team-detail">{jobRole}</span>
                            <span className="team-detail">{own ? `Hours this week: ${totalHours(own)}` : 'Loading…'}</span>
                          </div>
                        </div>
                      ) : (
                        <Placeholder />
                      )}
                    </th>
                    {days.map((date) => (
                      <td key={date} className={date === today ? 'is-today' : undefined}>
                        {own ? (
                          own.filter(on(date)).map((shift) => <ShiftBlock key={shift.id} shift={shift} onOpen={openForm} />)
                        ) : (
                          <Placeholder />
                        )}
                        {own && !own.some(on(date)) && <span className="visually-hidden">No shift</span>}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Phones and tablets: a list by day */}
        <div className="d-xl-none">
          {people && shifts && (
            <ul className="team-hours">
              {people.map(({ id, name }) => (
                <li key={id}>
                  <span>{name}</span>
                  <span>Hours this week: {totalHours(shifts.filter((shift) => shift.employeeId === id))}</span>
                </li>
              ))}
            </ul>
          )}
          <DayCards
            monday={monday}
            shifts={shifts}
            renderShift={(shift) => <ShiftBlock key={shift.id} shift={shift} showName onOpen={openForm} />}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <title>Team shifts · ShiftGuard</title>
      <div className="page-heading">
        <h1 className="h3 mb-0">Team shifts</h1>
        {team.data?.length !== 0 && (
          <button
            type="button"
            className="btn btn-primary"
            ref={addButton}
            aria-disabled={!team.data}
            onClick={() => team.data && openForm()}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Add shift
          </button>
        )}
      </div>

      {/* Always on the page, so that screen readers notice when the text changes */}
      <div role="status">
        {message && (
          <div className={`notice ${message.look}`}>
            <i className={`bi ${message.icon}`} aria-hidden="true" />
            <div>
              {message.text}
              {message.lines && (
                <ul className="notice-list">
                  {/* Two lines can have the same text, so the position is the key */}
                  {message.lines.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <WeekNav
        monday={monday}
        onGoTo={(date) => {
          setMessage(null)
          goToWeekOf(date, personId)
        }}
      >
        <div className="week-filter">
          <label className="form-label mb-0" htmlFor="person">
            Show
          </label>
          <select
            id="person"
            className="form-select"
            value={personId}
            onChange={(event) => goToWeekOf(monday, event.target.value)}
          >
            <option value="">Everyone</option>
            {team.data?.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </WeekNav>

      {error && <LoadError message={error.message} onTryAgain={tryAgain} />}
      {content}

      {isLocked && <LockedShift shift={form.shift} onClose={() => setForm(null)} />}
      {form && !isLocked && (
        <ShiftForm
          shift={form.shift}
          team={team.data}
          employeeId={personId}
          date={monday === mondayOf(today) ? today : monday}
          onDone={showResult}
          onClose={() => setForm(null)}
        />
      )}
    </>
  )
}
