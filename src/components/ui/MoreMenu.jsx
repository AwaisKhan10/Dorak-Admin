import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreVertical } from 'lucide-react'
import { useLocale } from '@/i18n/locale'

export function MoreMenu({ items = [], ariaLabel = 'More' }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const [pos, setPos] = useState({ top: 0, insetInlineEnd: 0 })
  const { t, isRtl } = useLocale()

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
      setPos({
        top: box.bottom + 8,
        insetInlineEnd: Math.max(12, isRtl ? box.left : window.innerWidth - box.right),
      })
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
        aria-label={t(ariaLabel)}
        aria-expanded={open}
      >
        <MoreVertical size={16} />
      </button>
      {open
        ? createPortal(
            <>
              <button type="button" className="more-menu-backdrop" aria-label={t('Close menu')} onClick={() => setOpen(false)} />
              <ul className="more-menu-list" style={{ top: pos.top, insetInlineEnd: pos.insetInlineEnd, right: 'auto' }}>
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
                      {t(item.label)}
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
