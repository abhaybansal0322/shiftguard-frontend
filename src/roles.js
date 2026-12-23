const SUPPORT = { path: '/support', label: 'Support', icon: 'bi-chat-heart' }
const GUIDANCE = { path: '/guidance', label: 'Guidance', icon: 'bi-lightbulb' }
const PROFILE = { path: '/profile', label: 'My profile', icon: 'bi-person-circle' }

/** The first menu item is the role's home page. */
export const ROLES = {
  EMPLOYEE: {
    label: 'Employee',
    menu: [{ path: '/my-shifts', label: 'My shifts', icon: 'bi-calendar-week' }, SUPPORT, GUIDANCE, PROFILE],
  },
  MANAGER: {
    label: 'Manager',
    menu: [
      { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
      { path: '/team-shifts', label: 'Team shifts', icon: 'bi-people' },
      SUPPORT,
      GUIDANCE,
      PROFILE,
    ],
  },
  ADMIN: {
    label: 'Admin',
    menu: [{ path: '/alert-limits', label: 'Alert limits', icon: 'bi-sliders' }, PROFILE],
  },
}

export const ALL_PATHS = [...new Set(Object.values(ROLES).flatMap((role) => role.menu.map((item) => item.path)))]
