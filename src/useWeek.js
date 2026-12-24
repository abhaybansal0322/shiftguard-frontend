import { useSearchParams } from 'react-router'
import { getToday, isDate, mondayOf } from './dates.js'

/** The week in the address, such as ?week=2026-12-21. Anything that is not a date means the current week. */
export default function useWeek() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('week')
  const monday = mondayOf(isDate(asked) ? asked : getToday())

  function goToWeekOf(date) {
    // Without this check, the back button would stop at the same week twice
    if (mondayOf(date) !== monday) setParams({ week: mondayOf(date) })
  }

  return [monday, goToWeekOf]
}
