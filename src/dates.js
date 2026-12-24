// Dates are 'YYYY-MM-DD' and times are 'YYYY-MM-DDTHH:mm', exactly as the API sends them. The maths runs in UTC,
// so the browser's time zone can never move a shift. On a day when the clocks change, a length can be an hour out.
const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE

function toMs(date, time = '00:00') {
  return Date.parse(`${date}T${time}Z`)
}

/** The clock time of an instant in a time zone, in the same form as the API's times. */
export function localTime(instant, timeZone) {
  // Swedish times are written as YYYY-MM-DD HH:mm:ss
  return instant.toLocaleString('sv-SE', { timeZone }).slice(0, 16).replace(' ', 'T')
}

/** Now where ShiftGuard is used, which can differ from the time on this device. */
export function getNow() {
  return localTime(new Date(), import.meta.env.APP_TIME_ZONE)
}

export function getToday() {
  return dateOf(getNow())
}

/** Whether hours can be logged. The backend checks it again. */
export function hasEnded(shift, now = getNow()) {
  return shift.endTime <= now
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

/** Such as Fri 25 Dec */
export function dayText(date) {
  return `${weekdayName(date)} ${shortDate(date)}`
}

/** Such as Today, Tomorrow or Sat 26 Dec */
export function relativeDay(date, today = getToday()) {
  if (date === today) return 'Today'
  return date === addDays(today, 1) ? 'Tomorrow' : dayText(date)
}

/** Such as 24 December 2026 */
export function longDate(date) {
  return format(date, { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Such as 24 December 2026 at 14:20 */
export function dateAndTime(localTime) {
  return `${longDate(dateOf(localTime))} at ${timeOf(localTime)}`
}

/** Such as 21 to 27 December 2026. Repeats the month and year only when they change. */
export function weekTitle(monday) {
  const sunday = addDays(monday, 6)
  const start = { day: 'numeric' }
  if (monday.slice(0, 7) !== sunday.slice(0, 7)) start.month = 'long'
  if (monday.slice(0, 4) !== sunday.slice(0, 4)) start.year = 'numeric'
  return `${format(monday, start)} to ${longDate(sunday)}`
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
