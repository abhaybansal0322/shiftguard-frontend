import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { EMERGENCY, SUGGESTED_QUESTIONS, splitAtPhones } from './guidance.js'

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

test('the emergency card has the same words as the backend', () => {
  const file = new URL('../../backend/src/main/java/com/bupa/shiftguard/service/GuidanceService.java', import.meta.url)
  const [, java] = readFileSync(file, 'utf8').match(/EMERGENCY = new GuidanceResponse\((.*?)\);\n/s)
  const { title, tips, nextStep, contacts } = EMERGENCY
  assert.deepEqual(
    [...java.matchAll(/"(.*?)"/g)].map(([, text]) => text),
    [title, ...tips, nextStep, ...contacts.flatMap(({ name, phone }) => [name, phone])],
  )
})
