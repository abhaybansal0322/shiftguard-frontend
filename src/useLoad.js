import { useEffect, useState } from 'react'

/**
 * Runs load(key), and runs it again when the key changes or reload is called. Without data and error, it is loading.
 * reload keeps the old data on screen until the new data arrives.
 */
export default function useLoad(load, key) {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState({})

  useEffect(() => {
    // An older answer must never replace a newer one
    let isLatest = true
    load(key).then(
      (data) => isLatest && setAnswer({ key, attempt, data }),
      (error) => isLatest && setAnswer({ key, attempt, error }),
    )
    return () => {
      isLatest = false
    }
  }, [load, key, attempt])

  const isOld = answer.key !== key || (answer.error && answer.attempt !== attempt)
  return {
    data: isOld ? undefined : answer.data,
    error: isOld ? undefined : answer.error,
    reload: () => setAttempt((number) => number + 1),
  }
}
