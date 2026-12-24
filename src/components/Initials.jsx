/** Hidden from screen readers, because the name is always next to it. */
export default function Initials({ name, small }) {
  const words = name.trim().split(/\s+/)
  return (
    <span className={`initials ${small ? 'initials-small' : ''}`} aria-hidden="true">
      {words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')}
    </span>
  )
}
