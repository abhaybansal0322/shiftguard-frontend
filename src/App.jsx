import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { clearToken, getProfile, hasToken, login, onSessionExpired } from './api/client.js'
import Layout from './components/Layout.jsx'
import MessageCard from './components/MessageCard.jsx'
import AlertLimitsPage from './pages/AlertLimitsPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyShiftsPage from './pages/MyShiftsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import SupportPage from './pages/SupportPage.jsx'
import SupportRequestPage from './pages/SupportRequestPage.jsx'
import TeamShiftsPage from './pages/TeamShiftsPage.jsx'
import { ALL_PATHS, ROLES } from './roles.js'

export default function App() {
  // status is loading, error, signedOut or signedIn
  const [session, setSession] = useState({ status: hasToken() ? 'loading' : 'signedOut' })

  function loadProfile() {
    return getProfile().then(
      (profile) => setSession({ status: 'signedIn', profile }),
      (error) => {
        // onSessionExpired has already dealt with a 401
        if (error.status !== 401) setSession({ status: 'error', message: error.message })
      },
    )
  }

  useEffect(() => {
    onSessionExpired(() => setSession({ status: 'signedOut', notice: 'Please sign in again.' }))
    if (hasToken()) loadProfile()
  }, [])

  async function signIn(email, password) {
    await login(email, password)
    await loadProfile()
  }

  function signOut() {
    clearToken()
    setSession({ status: 'signedOut' })
  }

  function tryAgain() {
    setSession({ status: 'loading' })
    loadProfile()
  }

  if (session.status === 'loading') {
    return (
      <main className="full-page">
        <title>ShiftGuard</title>
        <p className="d-flex align-items-center gap-3 mb-0" role="status">
          <span className="spinner-border text-body-secondary" aria-hidden="true" />
          Loading ShiftGuard…
        </p>
      </main>
    )
  }

  if (session.status === 'error') {
    return (
      <main className="full-page">
        <MessageCard title="Connection problem" heading="Something is not working" icon="bi-cloud-slash">
          <p role="alert">{session.message} You are still signed in.</p>
          <button type="button" className="btn btn-primary" onClick={tryAgain}>
            Try again
          </button>
        </MessageCard>
      </main>
    )
  }

  if (session.status === 'signedOut') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage notice={session.notice} onSignIn={signIn} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  const { profile } = session
  const { menu } = ROLES[profile.role]
  const home = menu[0]
  const homeLink = (
    <Link className="btn btn-primary" to={home.path}>
      Go to {home.label}
    </Link>
  )

  const supportLink = (
    <Link className="btn btn-primary" to="/support">
      Back to Support
    </Link>
  )

  function pageFor(path) {
    const item = menu.find((menuItem) => menuItem.path === path)
    if (!item) {
      return (
        <MessageCard title="No access" heading="You do not have access to this page" icon="bi-lock">
          <p>It is for a different role. Your own pages are in the menu.</p>
          {homeLink}
        </MessageCard>
      )
    }
    if (path === '/my-shifts') return <MyShiftsPage managerName={profile.managerName} />
    if (path === '/dashboard') return <DashboardPage />
    if (path === '/team-shifts') return <TeamShiftsPage />
    if (path === '/alert-limits') return <AlertLimitsPage />
    if (path === '/support') return <SupportPage profile={profile} />
    if (path === '/profile') return <ProfilePage profile={profile} />
    return (
      <MessageCard title={item.label} heading="Coming soon" icon={item.icon}>
        <p className="mb-0">We are still building “{item.label}”. Please check back later.</p>
      </MessageCard>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={home.path} replace />} />
      <Route path="/login" element={<Navigate to={home.path} replace />} />
      <Route element={<Layout profile={profile} onSignOut={signOut} />}>
        {ALL_PATHS.map((path) => (
          <Route key={path} path={path} element={pageFor(path)} />
        ))}
        {/* Open to every role, because the backend decides who may read a request */}
        <Route
          path="/support/:id"
          element={
            <SupportRequestPage
              isManager={profile.role === 'MANAGER'}
              backLink={profile.role === 'ADMIN' ? homeLink : supportLink}
            />
          }
        />
        <Route
          path="*"
          element={
            <MessageCard title="Page not found" heading="We could not find that page" icon="bi-compass">
              <p>The address may be wrong, or the page may have moved.</p>
              {homeLink}
            </MessageCard>
          }
        />
      </Route>
    </Routes>
  )
}
