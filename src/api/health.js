// Resolves with { message, app, database }. Never rejects, so the page only has results to show.
export async function getHealth() {
  try {
    const response = await fetch('/api/health', { signal: AbortSignal.timeout(10000) })
    // A 503 is the backend telling us that the database is down
    if (response.ok || response.status === 503) {
      return await response.json()
    }
  } catch {
    // No answer, or not JSON: the result below covers it
  }
  return {
    message: 'We can’t reach ShiftGuard right now. Please try again shortly.',
    app: 'DOWN',
    database: 'UNKNOWN',
  }
}
