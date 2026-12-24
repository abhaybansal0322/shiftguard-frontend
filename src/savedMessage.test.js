import assert from 'node:assert/strict'
import test from 'node:test'
import { datesToCheck, describeAlerts } from './savedMessage.js'

const shift = (startTime, ...messages) => ({ startTime, alerts: messages.map((message) => ({ message })) })

test('a Sunday shift also checks the Monday and Tuesday after it', () => {
  assert.deepEqual(datesToCheck('2026-12-27T14:00'), ['2026-12-21', '2026-12-29'])
  assert.deepEqual(datesToCheck('2026-12-21T07:00'), ['2026-12-21', '2026-12-29'])
})

test('the message says "No alerts" only when there are none', () => {
  assert.equal(describeAlerts('Priya Nair', [shift('2026-12-26T07:00')]).text, 'Shift saved. No alerts.')
  assert.deepEqual(describeAlerts('Priya Nair', [shift('2026-12-25T14:00'), shift('2026-12-26T07:00', 'Short.')]), {
    text: 'Shift saved. Priya has 1 alert to check:',
    lines: ['Sat 26 Dec: Short.'],
  })
})

test('at most three alerts are listed', () => {
  const three = [shift('2026-12-26T07:00', 'A', 'B'), shift('2026-12-27T07:00', 'C')]
  assert.equal(describeAlerts('Sam Wilson', three).lines.length, 3)
  const five = describeAlerts('Sam Wilson', [...three, shift('2026-12-28T07:00', 'D', 'E')])
  assert.equal(five.text, 'Shift saved. Sam has 5 alerts to check:')
  assert.deepEqual(five.lines.slice(2), ['Sun 27 Dec: C', 'and 2 more'])
})
