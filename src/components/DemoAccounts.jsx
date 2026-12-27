// Public on purpose: it opens only made-up accounts. They come from DemoData.java in the shiftguard-backend repo.
// Change both repos.
const DEMO_PASSWORD = 'shiftguard-demo'

const ACCOUNTS = [
  { name: 'Priya', role: 'nurse' },
  { name: 'Meera', role: 'nurse' },
  { name: 'Sarah', role: 'manager' },
  { name: 'David', role: 'manager' },
  { name: 'Asha', role: 'admin' },
]

/** Fills in the form and nothing more. LoginPage shows it on the development server only. */
export default function DemoAccounts({ onPick }) {
  return (
    <section className="demo-accounts" aria-labelledby="demo-heading">
      <h2 id="demo-heading">Demo accounts</h2>
      <p>Choose one to fill in the form.</p>
      <div className="d-flex flex-wrap gap-2">
        {ACCOUNTS.map(({ name, role }) => (
          <button
            key={name}
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => onPick(`${name.toLowerCase()}@shiftguard.example`, DEMO_PASSWORD)}
          >
            {name} <span className="text-body-secondary">({role})</span>
          </button>
        ))}
      </div>
    </section>
  )
}
