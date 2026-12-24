import { dateOf, dayText, shiftTimes } from './dates.js'

const MAX_LENGTH = 1000
const SHOW_COUNT_FROM = 100

/** How the form starts when it is opened from a shift. */
export function aboutShift(shift) {
  return `About my shift on ${dayText(dateOf(shift.startTime))}, ${shiftTimes(shift)}: `
}

/** Empty until the message is nearly full. The backend refuses a message that is too long. */
export function lengthHint(message) {
  const left = MAX_LENGTH - message.trim().length
  if (left > SHOW_COUNT_FROM) return ''
  const count = Math.abs(left) === 1 ? '1 character' : `${Math.abs(left)} characters`
  return left < 0 ? `${count} too many` : `${count} left`
}
