/** A friendly full-page message. title is for the browser tab, heading is for the page. */
export default function MessageCard({ title, heading, icon, children }) {
  return (
    <section className="card message-card">
      <title>{`${title} · ShiftGuard`}</title>
      <div className="card-body p-4 p-md-5">
        <i className={`bi ${icon} message-icon`} aria-hidden="true" />
        <h1 className="h3 mt-4">{heading}</h1>
        {children}
      </div>
    </section>
  )
}
