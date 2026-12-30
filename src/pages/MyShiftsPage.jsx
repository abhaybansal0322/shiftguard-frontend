import { useState } from 'react'
import { Link } from 'react-router'
import { getMyWeek, getShifts } from '../api/client.js'
import AlertBadges from '../components/AlertBadges.jsx'
import AskForSupport from '../components/AskForSupport.jsx'
import DayCards from '../components/DayCards.jsx'
import EmptyCard from '../components/EmptyCard.jsx'
import LoadError from '../components/LoadError.jsx'
import LogHoursForm from '../components/LogHoursForm.jsx'
import MyWeekCard from '../components/MyWeekCard.jsx'
import SupportButton from '../components/SupportButton.jsx'
import WeekNav from '../components/WeekNav.jsx'
import { addDays, dateOf, dayText, getToday, hasEnded, mondayOf, shiftTimes } from '../dates.js'
import { shiftLength, totalHours } from '../hours.js'
import { aboutShift } from '../support.js'
import useLoad from '../useLoad.js'
import useSupportDrafts from '../useSupportDrafts.js'
import useWeek from '../useWeek.js'

const loadWeek = (monday) => getShifts(monday, addDays(monday, 6))

export default function MyShiftsPage({ managerName }) {
  const [monday, goToWeekOf] = useWeek()
  const { data: shifts, error, reload } = useLoad(loadWeek, monday)
  const myWeek = useLoad(getMyWeek, 'my-week')
  // The shift whose hours are being logged, and the id of the last one that was saved
  const [logging, setLogging] = useState(null)
  const [savedId, setSavedId] = useState(null)

  const support = useSupportDrafts()
  const askAbout = (shift) => support.open(shift.id, aboutShift(shift))

  function reloadAll() {
    reload()
    myWeek.reload()
  }

  function renderShift(shift) {
    const isLogged = shift.actualHours !== null
    return (
      <div key={shift.id}>
        <p className="shift-time">{shiftTimes(shift)}</p>
        <div className="shift-hours">
          <span>{shiftLength(shift)}</span>
          {(isLogged || hasEnded(shift)) && (
            <button
              type="button"
              className="btn btn-sm btn-quiet"
              onClick={() => {
                setSavedId(null)
                setLogging(shift)
              }}
            >
              {isLogged ? 'Change' : 'Log hours'}
              <span className="visually-hidden">
                {isLogged && ' hours'} for {dayText(dateOf(shift.startTime))}, {shiftTimes(shift)}
              </span>
            </button>
          )}
        </div>
        {/* Next to the button, so it is on screen on a phone. Always here, so screen readers notice the text. */}
        <p className="hours-saved" role="status">
          {savedId === shift.id && (
            <>
              <i className="bi bi-check-circle me-2" aria-hidden="true" />
              Hours logged. Thank you.
            </>
          )}
        </p>
        <AlertBadges alerts={shift.alerts} showMessages />
        <SupportButton shift={shift} onAsk={askAbout} />
      </div>
    )
  }

  let content
  if (error && !shifts) {
    content = null
  } else if (shifts?.length === 0) {
    content = (
      <EmptyCard icon="bi-cup-hot" heading="No shifts this week">
        When your manager adds a shift, it will show here.
      </EmptyCard>
    )
  } else {
    content = (
      <>
        <p className="week-summary" role="status">
          {shifts
            ? `${shifts.length} ${shifts.length === 1 ? 'shift' : 'shifts'}. Hours this week: ${totalHours(shifts)}`
            : 'Loading shifts…'}
        </p>
        <DayCards monday={monday} shifts={shifts} renderShift={renderShift} />
      </>
    )
  }

  return (
    <div className="my-shifts">
      <title>My shifts · ShiftGuard</title>
      <h1 className="h3 mb-4">My shifts</h1>
      <AskForSupport support={support} managerName={managerName}>
        You can follow it on your <Link to="/support">Support page</Link>.
      </AskForSupport>
      {monday === mondayOf(getToday()) && (
        <>
          {myWeek.error && (
            <LoadError message="We can’t show your next shift right now." onTryAgain={myWeek.reload} />
          )}
          {(myWeek.data || !myWeek.error) && <MyWeekCard week={myWeek.data} onAsk={askAbout} />}
        </>
      )}
      <WeekNav
        monday={monday}
        onGoTo={(date) => {
          setSavedId(null)
          goToWeekOf(date)
        }}
      />
      {error && <LoadError message={error.message} onTryAgain={reload} />}
      {content}
      {logging && (
        <LogHoursForm
          shift={logging}
          onSaved={() => {
            setSavedId(logging.id)
            reloadAll()
          }}
          onGone={reloadAll}
          onClose={() => setLogging(null)}
        />
      )}
    </div>
  )
}
