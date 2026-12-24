import { useSearchParams } from 'react-router'
import { getToday, isDate, mondayOf } from './dates.js'

/**
 * The week in the address, and the person if there is one, such as ?week=2026-12-21&person=4. Anything that is not a
 * date means the current week. The page checks the person, because only it knows the team.
 */
export default function useWeek() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('week')
  const monday = mondayOf(isDate(asked) ? asked : getToday())
  const person = params.get('person') ?? ''

  // Both at once, because two changes to the address in a row would undo each other
  function goToWeekOf(date, newPerson = '') {
    const week = mondayOf(date)
    // Without this check, the back button would stop at the same week twice
    if (week !== monday || newPerson !== person) setParams(newPerson ? { week, person: newPerson } : { week })
  }

  return [monday, goToWeekOf, person]
}
