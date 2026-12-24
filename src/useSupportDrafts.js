import { useState } from 'react'
import { createSupportRequest } from './api/client.js'

const NOT_CONFIRMED =
  'We could not confirm that this was sent. Please check your Support page before sending it again.'

const withoutSent = (drafts) =>
  Object.fromEntries(Object.entries(drafts).filter(([, { status }]) => status !== 'sent'))

/**
 * The support requests being written on a page, in memory only, because they are private. They live here and not in
 * the form, so that closing it keeps the text, and opening it again during a slow send cannot send it twice.
 * Each draft has a status: editing, sending, failed or sent. onAnswer runs after each send, also when it failed.
 */
export default function useSupportDrafts(onAnswer) {
  const [drafts, setDrafts] = useState({})
  const [openKey, setOpenKey] = useState(null)

  function update(key, changes) {
    setDrafts((all) => ({ ...all, [key]: { ...all[key], ...changes } }))
  }

  /** Continues the draft with this key, or starts one with the given message. */
  function open(key, message = '') {
    setDrafts((all) => ({
      [key]: { message, urgency: '', status: 'editing', mistakes: {}, error: null },
      ...withoutSent(all),
    }))
    setOpenKey(key)
  }

  /** Removes the notice about a send. The text of a failed one stays. */
  function dismiss(key) {
    if (drafts[key].status === 'failed') update(key, { status: 'editing' })
    else setDrafts(withoutSent)
  }

  async function send(key) {
    const { message, urgency, status } = drafts[key]
    if (status === 'sending') return
    update(key, { status: 'sending', mistakes: {}, error: null })
    try {
      // The backend checks both fields and names the wrong ones, so the rules are not repeated here
      await createSupportRequest({ message: message.trim(), urgency })
      update(key, { status: 'sent', message: '', urgency: '' })
    } catch (e) {
      const hasMistakes = Object.keys(e.fields ?? {}).length > 0
      update(key, {
        status: 'failed',
        mistakes: hasMistakes ? e.fields : {},
        error: hasMistakes ? null : e.status === 0 ? NOT_CONFIRMED : e.message,
      })
    }
    onAnswer?.()
  }

  return { drafts, openKey, open, close: () => setOpenKey(null), update, dismiss, send }
}
