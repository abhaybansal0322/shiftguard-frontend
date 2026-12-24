// Dates are 'YYYY-MM-DD' and times are 'YYYY-MM-DDTHH:mm', exactly as the API sends them. The maths runs in UTC,
// so the browser's time zone can never move a shift. On a day when the clocks change, a length can be an hour out.
const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE

function toMs(date, time = '00:00') {
  return Date.parse(`${date}T${time}Z`)
}

/** Today where ShiftGuard is used, which can differ from today on this device. */
export function getToday() {
  // Swedish dates are written as YYYY-MM-DD
  return new Date().toLocaleDateString('sv-SE', { timeZone: import.meta.env.APP_TIME_ZONE })
}

export function addDays(date, days) {
  return new Date(toMs(date) + days * DAY).toISOString().slice(0, 10)
}

export function isDate(text) {
  // The last check refuses days such as 30 February
  return /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(toMs(text)) && addDays(text, 0) === text
}

export function mondayOf(date) {
  return addDays(date, -((new Date(toMs(date)).getUTCDay() + 6) % 7))
}

/** Monday to Sunday. */
export function daysOfWeek(monday) {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(monday, day))
}

/** NaN when a part is missing. */
export function minutesBetween(startDate, startTime, endDate, endTime) {
  return (toMs(endDate, endTime) - toMs(startDate, startTime)) / MINUTE
}

function format(date, options) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(toMs(date))
}

export function weekdayName(date) {
  return format(date, { weekday: 'short' })
}

/** Such as 25 Dec */
export function shortDate(date) {
  return format(date, { day: 'numeric', month: 'short' })
}

/** Such as 21 to 27 December 2026. Repeats the month and year only when they change. */
export function weekTitle(monday) {
  const sunday = addDays(monday, 6)
  const start = { day: 'numeric' }
  if (monday.slice(0, 7) !== sunday.slice(0, 7)) start.month = 'long'
  if (monday.slice(0, 4) !== sunday.slice(0, 4)) start.year = 'numeric'
  return `${format(monday, start)} to ${format(sunday, { day: 'numeric', month: 'long', year: 'numeric' })}`
}

export function dateOf(localTime) {
  return localTime.slice(0, 10)
}

export function timeOf(localTime) {
  return localTime.slice(11)
}

/** Such as 14:00 to 22:00, or 22:00 to 06:00, ends Wed */
export function shiftTimes({ startTime, endTime }) {
  const times = `${timeOf(startTime)} to ${timeOf(endTime)}`
  return dateOf(startTime) === dateOf(endTime) ? times : `${times}, ends ${weekdayName(dateOf(endTime))}`
}

/** Such as 8 hours, or 8 hours 30 minutes */
export function formatLength(minutes) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const parts = []
  if (hours || !rest) parts.push(hours === 1 ? '1 hour' : `${hours} hours`)
  if (rest) parts.push(rest === 1 ? '1 minute' : `${rest} minutes`)
  return parts.join(' ')
}

/** The planned hours of these shifts together, such as 24 hours planned */
export function plannedLength(shifts) {
  const minutes = shifts.reduce((total, shift) => total + Math.round(shift.plannedHours * 60), 0)
  return `${formatLength(minutes)} planned`
}
