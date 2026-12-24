import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { ROLES } from '../roles.js'

/** One set of markup for all sizes. The theme file turns the sidebar into a top bar and a bottom menu on phones. */
export default function Layout({ profile, onSignOut }) {
  const { pathname } = useLocation()
  const main = useRef(null)
  const role = ROLES[profile.role]

  // Without this, a keyboard or screen reader user is not told that the page changed
  useEffect(() => {
    // Without preventScroll, the browser hides the page heading behind the top bar on phones
    main.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app-shell">
      <header className="app-bar">
        <p className="app-brand">
          <i className="bi bi-shield-check" aria-hidden="true" />
          <span>ShiftGuard</span>
        </p>
        <nav className="app-menu" aria-label="Main menu">
          <ul>
            {role.menu.map(({ path, label, icon }) => (
              <li key={path}>
                <NavLink to={path}>
                  <i className={`bi ${icon}`} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="app-account">
          <div className="app-person">
            <span className="app-name">{profile.name}</span>
            <span className="app-role">{role.label}</span>
          </div>
          <button type="button" className="btn btn-quiet" onClick={onSignOut}>
            <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </header>
      <main className="app-main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
