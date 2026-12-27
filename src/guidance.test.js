import assert from 'node:assert/strict'
import test from 'node:test'
import { SUGGESTED_QUESTIONS, splitAtPhones } from './guidance.js'

test('only the last suggested question depends on the role', () => {
  const { EMPLOYEE, MANAGER } = SUGGESTED_QUESTIONS
  assert.equal(EMPLOYEE.length, 6)
  assert.deepEqual(EMPLOYEE.slice(0, 5), MANAGER.slice(0, 5))
  assert.equal(EMPLOYEE[5], 'How do I talk to my line manager?')
  assert.equal(MANAGER[5], 'How can I support a tired team member?')
})

test('every second part of a text is an emergency number', () => {
  assert.deepEqual(splitAtPhones('Call 112. Or call 14416.'), ['Call ', '112', '. Or call ', '14416', '.'])
  assert.deepEqual(splitAtPhones('Room 1120 has no number'), ['Room 1120 has no number'])
})
