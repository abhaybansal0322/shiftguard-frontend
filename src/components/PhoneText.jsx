import { splitAtPhones } from '../guidance.js'

/** Turns the emergency numbers in a text into links that start a call. */
export default function PhoneText({ text }) {
  return (
    <span>
      {splitAtPhones(text).map((part, index) =>
        index % 2 === 1 ? (
          // The parts of a text never change places
          <a key={index} href={`tel:${part}`} className="phone-link">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </span>
  )
}
