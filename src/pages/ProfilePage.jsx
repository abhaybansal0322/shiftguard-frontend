import { ROLES } from '../roles.js'

function initials(name) {
  const words = name.trim().split(/\s+/)
  return words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')
}

export default function ProfilePage({ profile }) {
  const details = [
    ['Email', profile.email],
    ['Job role', profile.jobRole],
    ['Department', profile.department],
  ]
  if (profile.managerName) details.push(['Line manager', profile.managerName])

  return (
    <>
      <title>My profile · ShiftGuard</title>
      <h1 className="h3 mb-4">My profile</h1>
      <section className="card profile-card">
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <span className="profile-initials" aria-hidden="true">
              {initials(profile.name)}
            </span>
            <div>
              <h2 className="h4 mb-1">{profile.name}</h2>
              <p className="text-body-secondary mb-0">{ROLES[profile.role].label}</p>
            </div>
          </div>
          <dl className="profile-details">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
