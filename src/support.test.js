import assert from 'node:assert/strict'
import test from 'node:test'
import { aboutShift, lengthHint } from './support.js'

test('a request from a shift starts with its day and times', () => {
  assert.equal(
    aboutShift({ startTime: '2026-12-26T07:00', endTime: '2026-12-26T15:00' }),
    'About my shift on Sat 26 Dec, 07:00 to 15:00: ',
  )
})

test('the length shows only near the end, without the spaces around the message', () => {
  assert.equal(lengthHint('a'.repeat(899)), '')
  assert.equal(lengthHint('a'.repeat(900)), '100 characters left')
  assert.equal(lengthHint('a'.repeat(999)), '1 character left')
  assert.equal(lengthHint(`  ${'a'.repeat(1000)}\n`), '0 characters left')
  assert.equal(lengthHint('a'.repeat(1001)), '1 character too many')
  assert.equal(lengthHint('a'.repeat(501), 500), '1 character too many')
})
