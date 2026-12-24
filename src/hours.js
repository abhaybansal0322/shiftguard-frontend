import { formatLength } from './dates.js'

/** Whole minutes. Logged hours have two decimal places, so 7.33 becomes 7 hours 20 minutes. */
function toMinutes(hours) {
  return Math.round(hours * 60)
}

/** At most two decimal places. Rounded up, as the backend does in its alerts, so the two never disagree. */
export function roundHours(hours) {
  // The inner rounding removes noise such as 8.330000000000002
  return Math.ceil(Math.round(hours * 1e6) / 1e4) / 100
}

/** Such as 1 hour, or 8.5 hours */
export function hoursText(hours) {
  const rounded = roundHours(hours)
  return rounded === 1 ? '1 hour' : `${rounded} hours`
}

/** The hours of these shifts together: logged where they exist, otherwise planned. */
export function totalHours(shifts) {
  return roundHours(shifts.reduce((total, shift) => total + (shift.actualHours ?? shift.plannedHours), 0))
}

/** Such as 8 hours planned, or 7 hours 45 minutes logged */
export function shiftLength({ plannedHours, actualHours }) {
  return actualHours === null
    ? `${formatLength(toMinutes(plannedHours))} planned`
    : `${formatLength(toMinutes(actualHours))} logged`
}

/** For the two inputs of the log hours form, to the nearest 15 minutes, such as { hours: '7', minutes: '45' } */
export function toQuarters(hours) {
  const quarters = Math.round(toMinutes(hours) / 15)
  return { hours: String(Math.floor(quarters / 4)), minutes: String((quarters % 4) * 15).padStart(2, '0') }
}
