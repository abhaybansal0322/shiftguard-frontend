import { addDays, dateOf, dayText, mondayOf } from './dates.js'

const MAX_ALERTS_SHOWN = 3

/** A new shift can cause an alert on a later one, up to two days into the next week. */
export function datesToCheck(startTime) {
  const monday = mondayOf(dateOf(startTime))
  return [monday, addDays(monday, 8)]
}

/** What to say after a save, from that employee's shifts on the dates above. */
export function describeAlerts(employeeName, shifts) {
  const alerts = shifts.flatMap((shift) =>
    shift.alerts.map((alert) => `${dayText(dateOf(shift.startTime))}: ${alert.message}`),
  )
  if (alerts.length === 0) return { text: 'Shift saved. No alerts.', lines: [] }

  const count = alerts.length === 1 ? '1 alert' : `${alerts.length} alerts`
  const lines = alerts.slice(0, MAX_ALERTS_SHOWN)
  if (alerts.length > MAX_ALERTS_SHOWN) lines.push(`and ${alerts.length - MAX_ALERTS_SHOWN} more`)
  return { text: `Shift saved. ${employeeName.split(' ')[0]} has ${count} to check:`, lines }
}
