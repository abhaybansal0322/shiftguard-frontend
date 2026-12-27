const FOR_EVERYONE = [
  'How can I sleep after a night shift?',
  'I feel too tired to drive home',
  'I do not have enough rest between shifts',
  'I am working too many hours',
  'I feel stressed',
]

/** The backend has a topic for each of these. The admin has no Guidance page. */
export const SUGGESTED_QUESTIONS = {
  EMPLOYEE: [...FOR_EVERYONE, 'How do I talk to my line manager?'],
  MANAGER: [...FOR_EVERYONE, 'How can I support a tired team member?'],
}

/** Splits a text around the emergency numbers. Every second part is a number. */
export function splitAtPhones(text) {
  return text.split(/\b(112|14416)\b/)
}
