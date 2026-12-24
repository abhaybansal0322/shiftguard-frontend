/** A grey block in the place of a shift that is still loading. */
export default function Placeholder() {
  return (
    <span className="placeholder-glow d-block" aria-hidden="true">
      <span className="placeholder shift-placeholder" />
    </span>
  )
}
