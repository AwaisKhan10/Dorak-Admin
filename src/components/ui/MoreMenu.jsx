import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreVertical } from 'lucide-react'

export function MoreMenu({ items = [], ariaLabel = 'More' }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const [pos, setPos] = useState({ top: 0, right: 0 })

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function toggle(event) {
    event.stopPropagation()
    event.preventDefault()
    if (!open && buttonRef.current) {
      const box = buttonRef.current.getBoundingClientRect()
      setPos({ top: box.bottom + 8, right: Math.max(12, window.innerWidth - box.right) })
    }
    setOpen((current) => !current)
  }

  const visibleItems = items.filter(Boolean)

  return (
    <div className="more-menu" onClick={(event) => event.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-btn ghost"
        onClick={toggle}
        aria-label={ariaLabel}
        aria-expanded={open}
      >
        <MoreVertical size={16} />
      </button>
      {open
        ? createPortal(
            <>
              <button type="button" className="more-menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
              <ul className="more-menu-list" style={{ top: pos.top, right: pos.right }}>
                {visibleItems.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      className={item.danger ? 'is-danger' : ''}
                      onClick={() => {
                        setOpen(false)
                        item.onClick?.()
                      }}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </>,
            document.body,
          )
        : null}
    </div>
  )
}
