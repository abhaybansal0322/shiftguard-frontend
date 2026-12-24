import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatLength,
  hasEnded,
  isDate,
  localTime,
  longDate,
  minutesBetween,
  mondayOf,
  dateAndTime,
  relativeDay,
  shiftTimes,
  weekTitle,
} from './dates.js'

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
  assert.ok(Number.isNaN(minutesBetween('2026-12-22', '', '2026-12-22', '06:00')))
})

test('the time comes from the time zone of the app', () => {
  const lateEvening = new Date('2026-12-24T19:00:00Z')
  assert.equal(localTime(lateEvening, 'Asia/Kolkata'), '2026-12-25T00:30')
  assert.equal(localTime(lateEvening, 'Europe/London'), '2026-12-24T19:00')
  assert.equal(localTime(new Date('2026-07-01T12:00:00Z'), 'Europe/London'), '2026-07-01T13:00')
})

test('a shift has ended from the minute it ends', () => {
  const shift = { endTime: '2026-12-24T15:00' }
  assert.ok(!hasEnded(shift, '2026-12-24T14:59'))
  assert.ok(hasEnded(shift, '2026-12-24T15:00'))
  assert.ok(hasEnded(shift, '2027-01-01T06:00'))
})

test('near days are named', () => {
  assert.equal(relativeDay('2026-12-31', '2026-12-31'), 'Today')
  assert.equal(relativeDay('2027-01-01', '2026-12-31'), 'Tomorrow')
  assert.equal(relativeDay('2027-01-02', '2026-12-31'), 'Sat 2 Jan')
  assert.equal(longDate('2026-12-24'), '24 December 2026')
})

test('a date and time are written in full', () => {
  assert.equal(dateAndTime('2026-12-24T14:05'), '24 December 2026 at 14:05')
})
