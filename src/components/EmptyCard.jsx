export default function EmptyCard({ icon, heading, children }) {
  return (
    <div className="card message-card">
      <div className="card-body p-4 p-md-5">
        <i className={`bi ${icon} message-icon`} aria-hidden="true" />
        <h3 className="h5 mt-4">{heading}</h3>
        <p className="text-body-secondary mb-0">{children}</p>
      </div>
    </div>
  )
}
