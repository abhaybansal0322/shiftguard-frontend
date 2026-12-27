const FOR_EVERYONE = [
  'How can I sleep after a night shift?',
  'I feel too tired to drive home',
  'I do not have enough rest between shifts',
  'I am working too many hours',
  'I feel stressed',
]

/**
 * The shiftguard-guidance repo has a topic for each of these, and tests them in tests/test_provider.py. Change both
 * repos. The admin has no Guidance page.
 */
export const SUGGESTED_QUESTIONS = {
  EMPLOYEE: [...FOR_EVERYONE, 'How do I talk to my line manager?'],
  MANAGER: [...FOR_EVERYONE, 'How can I support a tired team member?'],
}

/**
 * What the backend answers to a message about danger. This copy shows without calling the backend, so it also works
 * when the backend is down. The original is in the shiftguard-backend repo, in GuidanceService.java. Change both repos,
 * and the exact text in their tests: guidance.test.js here and GuidanceApiTest.java there.
 */
export const EMERGENCY = {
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
}

/** Splits a text around the emergency numbers. Every second part is a number. */
export function splitAtPhones(text) {
  return text.split(/\b(112|14416)\b/)
}
