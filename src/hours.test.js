import assert from 'node:assert/strict'
import test from 'node:test'
import { hoursText, roundHours, shiftLength, toQuarters, totalHours } from './hours.js'

test('a total uses logged hours where they exist, even when they are 0', () => {
  const shifts = [
    { plannedHours: 8, actualHours: 9.5 },
    { plannedHours: 8, actualHours: 0 },
    { plannedHours: 8, actualHours: null },
  ]
  assert.equal(totalHours(shifts), 17.5)
  assert.equal(totalHours([]), 0)
})

test('hours are rounded up to two decimal places, without adding noise', () => {
  assert.equal(roundHours(40 + 1 / 60), 40.02)
  assert.equal(roundHours(8 + 1 / 3), 8.34)
  assert.equal(roundHours(8.33), 8.33)
  assert.equal(roundHours(0.1 + 0.2), 0.3)
  assert.equal(roundHours(40), 40)
})

test('one hour is singular', () => {
  assert.equal(hoursText(1), '1 hour')
  assert.equal(hoursText(8), '8 hours')
  assert.equal(hoursText(0.5), '0.5 hours')
})

test('a shift says whether its hours are planned or logged', () => {
  assert.equal(shiftLength({ plannedHours: 7 + 1 / 3, actualHours: null }), '7 hours 20 minutes planned')
  assert.equal(shiftLength({ plannedHours: 8, actualHours: 7.75 }), '7 hours 45 minutes logged')
  assert.equal(shiftLength({ plannedHours: 8, actualHours: 0 }), '0 hours logged')
})

test('the log hours form starts at the nearest 15 minutes', () => {
  assert.deepEqual(toQuarters(8), { hours: '8', minutes: '00' })
  assert.deepEqual(toQuarters(7 + 50 / 60), { hours: '7', minutes: '45' })
  assert.deepEqual(toQuarters(7 + 53 / 60), { hours: '8', minutes: '00' })
  assert.deepEqual(toQuarters(24), { hours: '24', minutes: '00' })
})
