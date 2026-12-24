import { getShifts } from '../api/client.js'
import DayCards from '../components/DayCards.jsx'
import EmptyCard from '../components/EmptyCard.jsx'
import LoadError from '../components/LoadError.jsx'
import WeekNav from '../components/WeekNav.jsx'
import { addDays, plannedLength, shiftTimes } from '../dates.js'
import useLoad from '../useLoad.js'
import useWeek from '../useWeek.js'

const loadWeek = (monday) => getShifts(monday, addDays(monday, 6))

export default function MyShiftsPage() {
  const [monday, goToWeekOf] = useWeek()
  const { data: shifts, error, reload } = useLoad(loadWeek, monday)

  let content
  if (error) {
    content = <LoadError message={error.message} onTryAgain={reload} />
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
          {shifts ? `${shifts.length} ${shifts.length === 1 ? 'shift' : 'shifts'}, ${plannedLength(shifts)}` : 'Loading shifts…'}
        </p>
        <DayCards
          monday={monday}
          shifts={shifts}
          renderShift={(shift) => (
            <div key={shift.id}>
              <p className="shift-time">{shiftTimes(shift)}</p>
              <p className="text-body-secondary mb-0">{plannedLength([shift])}</p>
            </div>
          )}
        />
      </>
    )
  }

  return (
    <>
      <title>My shifts · ShiftGuard</title>
      <h1 className="h3 mb-4">My shifts</h1>
      <WeekNav monday={monday} onGoTo={goToWeekOf} />
      {content}
    </>
  )
}
