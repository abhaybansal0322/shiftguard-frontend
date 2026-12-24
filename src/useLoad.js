import { useEffect, useState } from 'react'

/**
 * Runs load(key), and runs it again when the key changes or reload is called. Without data and error, it is loading.
 * reload keeps the old data until the new data arrives. If it fails, there is both an error and the old data.
 * replace swaps in newer data that another call returned.
 */
export default function useLoad(load, key) {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState({})

  useEffect(() => {
    // An older answer must never replace a newer one
    let isLatest = true
    load(key).then(
      (data) => isLatest && setAnswer({ key, attempt, data }),
      (error) => isLatest && setAnswer((old) => ({ key, attempt, error, data: old.key === key ? old.data : undefined })),
    )
    return () => {
      isLatest = false
    }
  }, [load, key, attempt])

  const isOther = answer.key !== key
  return {
    data: isOther ? undefined : answer.data,
    error: isOther || answer.attempt !== attempt ? undefined : answer.error,
    reload: () => setAttempt((number) => number + 1),
    replace: (data) => setAnswer({ key, attempt, data }),
  }
}
