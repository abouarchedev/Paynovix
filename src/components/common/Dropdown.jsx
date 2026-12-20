import { useEffect, useId, useRef, useState } from 'react'

export function Dropdown({ trigger, children, className = '', panelClass = '', onOpen }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef(null)
  const toggle = useRef(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    function closeOutside(event) {
      if (!anchor.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  function close(restore = false) {
    setOpen(false)
    if (restore) toggle.current?.focus()
  }
  function handleKeys(event) {
    if (open && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close(true)
    }
  }

  return (
    <div ref={anchor} className={'pop-anchor ' + className} onKeyDown={handleKeys}>
      {trigger({
        ref: toggle,
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onClick: () => {
          if (!open) onOpen?.()
          setOpen(!open)
        },
      })}
      {open && (
        <div id={id} className={'popover-panel ' + panelClass}>
          {children(() => close())}
        </div>
      )}
    </div>
  )
}
