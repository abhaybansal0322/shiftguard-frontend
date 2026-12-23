import { useState } from 'react'
import DemoAccounts from '../components/DemoAccounts.jsx'

const BENEFITS = [
  { icon: 'bi-calendar-week', text: 'See your shifts and hours' },
  { icon: 'bi-moon-stars', text: 'Know when you need rest' },
  { icon: 'bi-chat-heart', text: 'Ask for support privately' },
]

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="field-error">
      <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
      {message}
    </p>
  )
}

export default function LoginPage({ notice, onSignIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [fields, setFields] = useState({})
  // The last ApiError that is not about a single field
  const [error, setError] = useState(null)

  function showFieldErrors(form, messages) {
    setFields(messages)
    form.elements[messages.email ? 'email' : 'password'].focus()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (signingIn) return
    const form = event.currentTarget
    setError(null)

    const missing = {}
    if (!email.trim()) missing.email = 'Please enter your email.'
    if (!password) missing.password = 'Please enter your password.'
    if (missing.email || missing.password) {
      showFieldErrors(form, missing)
      return
    }

    setFields({})
    setSigningIn(true)
    try {
      await onSignIn(email, password)
    } catch (e) {
      if (e.fields.email || e.fields.password) showFieldErrors(form, e.fields)
      else setError(e)
    }
    setSigningIn(false)
  }

  function fillIn(demoEmail, demoPassword) {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setFields({})
    setError(null)
  }

  return (
    <div className="login">
      <title>Sign in · ShiftGuard</title>
      <header className="login-brand">
        <div className="login-brand-content">
          <p className="login-logo">
            <i className="bi bi-shield-check" aria-hidden="true" />
            ShiftGuard
          </p>
          <p className="login-tagline">Making work easier for frontline workers</p>
          <ul className="login-benefits">
            {BENEFITS.map(({ icon, text }) => (
              <li key={text}>
                <i className={`bi ${icon}`} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <main className="login-main">
        <div className="login-form">
          <h1>Sign in</h1>
          <p className="text-body-secondary mb-4">Welcome. Use your work email to continue.</p>

          <form onSubmit={handleSubmit} noValidate>
            {notice && !error && (
              <p className="notice" role="status">
                <i className="bi bi-info-circle" aria-hidden="true" />
                {notice}
              </p>
            )}
            {error && (
              <div className="notice notice-error" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{error.message}</span>
                {error.status === 0 && (
                  <button type="submit" className="btn btn-sm btn-quiet ms-auto">
                    Try again
                  </button>
                )}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fields.email)}
                aria-describedby={fields.email && 'email-error'}
              />
              <FieldError id="email-error" message={fields.email} />
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="password-box">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(fields.password)}
                  aria-describedby={fields.password && 'password-error'}
                />
                <button
                  type="button"
                  className="btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                </button>
              </div>
              <FieldError id="password-error" message={fields.password} />
            </div>

            {/* Not disabled while loading, because that would drop the keyboard focus */}
            <button type="submit" className="btn btn-primary w-100" aria-disabled={signingIn}>
              {signingIn && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {signingIn ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {import.meta.env.DEV && <DemoAccounts onPick={fillIn} />}
        </div>
      </main>
    </div>
  )
}
