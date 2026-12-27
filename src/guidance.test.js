import assert from 'node:assert/strict'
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

// The approved text. GuidanceApiTest.java in the shiftguard-backend repo has the same check. Change both repos.
test('the emergency card has the exact approved words', () => {
  assert.deepEqual(EMERGENCY, {
    type: 'EMERGENCY',
    title: 'Please get help now',
    tips: [
      'If you or someone else is in danger right now, call 112 or go to the nearest emergency department.',
      'If you are thinking about suicide or hurting yourself, you can also call Tele MANAS on 14416. It is free and open day and night.',
      'If you can, stay with someone you trust, or ask a colleague to stay with you.',
    ],
    nextStep: 'Please do not wait for a reply in this app.',
    contacts: [
      { name: 'Emergency services', phone: '112' },
      { name: 'Tele MANAS', phone: '14416' },
    ],
  })
})
