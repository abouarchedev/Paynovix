import { translate } from '../../i18n/language.js'
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'

export function Modal({ title, onClose, children, className = '' }) {
  const dialog = useRef(null)
  const headingId = useId()
  const closing = useRef(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    const node = dialog.current
    const previous = document.activeElement
    node.showModal()
    return () => {
      node.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  function dismiss() {
    if (closing.current) return
    const node = dialog.current
    if (reduced || !node?.animate) {
      onClose()
      return
    }
    closing.current = true
    const motion = node.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(4px) scale(.99)' },
      ],
      { duration: 110, easing: 'ease-in', fill: 'forwards' },
    )
    motion.finished.then(onClose, () => {
      closing.current = false
    })
  }
  return (
    <dialog
      className={'dialog ' + className}
      ref={dialog}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) dismiss()
      }}
    >
      <div className="dialog-body">
        <header>
          <h2 id={headingId}>{title}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label={translate('Fermer')}
            onClick={dismiss}
          >
            <X size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function Confirm({ title, text, onClose, onConfirm, label = translate('Supprimer') }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="muted">{text}</p>
      <div className="modal-actions">
        <button className="button secondary" autoFocus onClick={onClose}>
          {translate('Annuler')}
        </button>
        <button className="button danger" onClick={onConfirm}>
          {label}
        </button>
      </div>
    </Modal>
  )
}
