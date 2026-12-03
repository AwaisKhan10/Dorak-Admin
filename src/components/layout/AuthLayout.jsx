import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLocale } from '@/i18n/locale'

export function AuthLayout({ children, footer }) {
  return (
    <div className="auth-layout">
      <section className="auth-form-side">
        <div className="auth-form-center">{children}</div>
        {footer ? <div className="auth-form-footer">{footer}</div> : null}
      </section>
      <section className="auth-hero" aria-hidden="true" />
    </div>
  )
}

export function AuthMark() {
  return (
    <div className="auth-mark">
      <img src="/logo.png" alt="Dorak" />
    </div>
  )
}

export function AuthBackButton({ onClick, to, children = 'Back' }) {
  const { t, isRtl } = useLocale()
  const label = typeof children === 'string' ? t(children) : children
  const content = (
    <>
      <ChevronLeft size={16} style={isRtl ? { transform: 'scaleX(-1)' } : undefined} />
      {label}
    </>
  )

  if (to) {
    return (
      <Link to={to} className="auth-back">
        {content}
      </Link>
    )
  }

  return (
    <button type="button" className="auth-back" onClick={onClick}>
      {content}
    </button>
  )
}
