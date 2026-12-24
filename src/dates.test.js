import assert from 'node:assert/strict'
import test from 'node:test'
import { formatLength, isDate, minutesBetween, mondayOf, plannedLength, shiftTimes, weekTitle } from './dates.js'

test('weeks start on Monday', () => {
  assert.equal(mondayOf('2026-12-21'), '2026-12-21')
  assert.equal(mondayOf('2026-12-27'), '2026-12-21')
  assert.equal(mondayOf('2027-01-01'), '2026-12-28')
})

test('only real dates are accepted', () => {
  assert.ok(isDate('2028-02-29'))
  for (const wrong of [null, '', 'soon', '2026-02-30', '2026-13-01', '2026-1-1']) assert.ok(!isDate(wrong), wrong)
})

test('the week title repeats the month and year only when they change', () => {
  assert.equal(weekTitle('2026-12-21'), '21 to 27 December 2026')
  assert.equal(weekTitle('2026-11-30'), '30 November to 6 December 2026')
  assert.equal(weekTitle('2026-12-28'), '28 December 2026 to 3 January 2027')
})

test('an overnight shift says when it ends', () => {
  assert.equal(shiftTimes({ startTime: '2026-12-25T14:00', endTime: '2026-12-25T22:00' }), '14:00 to 22:00')
  assert.equal(shiftTimes({ startTime: '2026-12-22T22:00', endTime: '2026-12-23T06:00' }), '22:00 to 06:00, ends Wed')
})

test('lengths read as hours and minutes', () => {
  assert.equal(formatLength(minutesBetween('2026-12-22', '22:00', '2026-12-23', '06:30')), '8 hours 30 minutes')
  assert.equal(formatLength(60), '1 hour')
  assert.equal(formatLength(45), '45 minutes')
  assert.equal(formatLength(0), '0 hours')
  assert.equal(plannedLength([{ plannedHours: 8 }, { plannedHours: 7 + 1 / 3 }]), '15 hours 20 minutes planned')
  assert.ok(Number.isNaN(minutesBetween('2026-12-22', '', '2026-12-22', '06:00')))
})
