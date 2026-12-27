const TOKEN_KEY = 'shiftguard.token'
const LOGIN_PATH = '/auth/login'

let sessionExpired = () => {}

/** Every failed call throws this. status is 0 when the backend cannot be reached. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export function hasToken() {
  return sessionStorage.getItem(TOKEN_KEY) !== null
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

/** The callback runs when the backend no longer accepts the token. */
export function onSessionExpired(callback) {
  sessionExpired = callback
}

export async function request(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY)
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  let data
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    })
    data = response.status === 204 ? null : await response.json()
  } catch {
    // The backend always answers in JSON, so anything else came from a proxy in front of it
    throw new ApiError(0, 'We can’t reach ShiftGuard right now.')
  }

  if (response.ok) return data

  // A late answer to an old token must not end a newer session
  if (response.status === 401 && path !== LOGIN_PATH && token === sessionStorage.getItem(TOKEN_KEY)) {
    clearToken()
    sessionExpired()
  }
  throw new ApiError(response.status, data.message, data.fields)
}

export async function login(email, password) {
  // The backend refuses a bad token even on the login call
  clearToken()
  const { token } = await request(LOGIN_PATH, { method: 'POST', body: { email, password } })
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function getProfile() {
  return request('/me')
}

export function getTeam() {
  return request('/team')
}

/** Own shifts for an employee, team shifts for a manager. Both dates are included. A manager can ask for one person. */
export function getShifts(from, to, employeeId) {
  return request(`/shifts?from=${from}&to=${to}${employeeId ? `&employeeId=${employeeId}` : ''}`)
}

/** This week's totals, the last 6 weeks and each person, for a manager. */
export function getTeamDashboard() {
  return request('/dashboard/team')
}

/** The next shift, the rest before it and the hours this week, for an employee. */
export function getMyWeek() {
  return request('/my-week')
}

export function createShift(shift) {
  return request('/shifts', { method: 'POST', body: shift })
}

export function updateShift(id, times) {
  return request(`/shifts/${id}`, { method: 'PUT', body: times })
}

export function deleteShift(id) {
  return request(`/shifts/${id}`, { method: 'DELETE' })
}

export function logHours(id, actualHours) {
  return request(`/shifts/${id}/actual-hours`, { method: 'PATCH', body: { actualHours } })
}

/** Own requests for an employee, the team's for a manager. */
export function getSupportRequests() {
  return request('/support-requests')
}

export function getSupportRequest(id) {
  return request(`/support-requests/${id}`)
}

export function createSupportRequest(supportRequest) {
  return request('/support-requests', { method: 'POST', body: supportRequest })
}

export function changeSupportStatus(id, status) {
  return request(`/support-requests/${id}/status`, { method: 'PATCH', body: { status } })
}

/** The question goes in the body, never in the address, because it is private. */
export function askGuidance(question) {
  return request('/guidance', { method: 'POST', body: { question } })
}

export function getAlertLimits() {
  return request('/alert-limits')
}

export function changeAlertLimits(limits) {
  return request('/alert-limits', { method: 'PUT', body: limits })
}
