import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreVertical } from 'lucide-react'
import { useLocale } from '@/i18n/locale'

const MENU_MIN_WIDTH = 168
const VIEW_PAD = 12
const GAP = 8

function menuPosition(box, isRtl) {
  const top = Math.min(box.bottom + GAP, window.innerHeight - VIEW_PAD)
  if (isRtl) {
    const left = Math.max(VIEW_PAD, Math.min(box.left, window.innerWidth - MENU_MIN_WIDTH - VIEW_PAD))
    return { top, left, right: 'auto' }
  }
  const right = Math.max(VIEW_PAD, window.innerWidth - box.right)
  return { top, right, left: 'auto' }
}

export function MoreMenu({ items = [], ariaLabel = 'More' }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const [pos, setPos] = useState({ top: 0, right: VIEW_PAD, left: 'auto' })
  const { t, isRtl } = useLocale()

  function updatePosition() {
    if (!buttonRef.current) return
    setPos(menuPosition(buttonRef.current.getBoundingClientRect(), isRtl))
  }

  useLayoutEffect(() => {
    if (!open) return undefined
    updatePosition()
    // After paint, clamp using the real menu width if it grew past min-width.
    const list = listRef.current
    if (list && buttonRef.current) {
      const box = buttonRef.current.getBoundingClientRect()
      const width = Math.max(MENU_MIN_WIDTH, list.offsetWidth)
      if (isRtl) {
        const left = Math.max(VIEW_PAD, Math.min(box.left, window.innerWidth - width - VIEW_PAD))
        setPos({ top: Math.min(box.bottom + GAP, window.innerHeight - VIEW_PAD), left, right: 'auto' })
      } else {
        const right = Math.max(VIEW_PAD, window.innerWidth - box.right)
        setPos({ top: Math.min(box.bottom + GAP, window.innerHeight - VIEW_PAD), right, left: 'auto' })
      }
    }
    return undefined
  }, [open, isRtl])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onReposition() {
      updatePosition()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open, isRtl])

  function toggle(event) {
    event.stopPropagation()
    event.preventDefault()
    if (!open) updatePosition()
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
              <ul
                ref={listRef}
                className="more-menu-list"
                style={{ top: pos.top, right: pos.right, left: pos.left }}
              >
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
