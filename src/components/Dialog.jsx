import { useEffect } from 'react'

/**
 * A pop-up that opens as soon as it is on the page. It fills the screen on phones, unless it is small.
 * To close it, call close() on the ref. The browser then gives the focus back and onClose runs.
 */
export default function Dialog({ ref, title, small, onClose, children }) {
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [ref])

  return (
    <dialog
      className={`shift-dialog ${small ? 'shift-dialog-small' : ''}`}
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
    >
      <h2 className="dialog-title" id="dialog-title">
        {title}
      </h2>
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}
