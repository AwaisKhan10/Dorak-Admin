import { Bell, ArrowLeft, LogOut, Menu, Languages } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { useLocale } from '@/i18n/locale'

export function Header({ title, backTo, actions, onMenuClick }) {
  const { admin, logout } = useAuth()
  const { unreadCount } = useContent()
  const navigate = useNavigate()
  const { t, locale, setLocale, isRtl } = useLocale()

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label={t('Open menu')}>
          <Menu size={20} />
        </button>
        {backTo ? (
          <button className="icon-btn back-btn" onClick={() => navigate(backTo)} aria-label={t('Go back')}>
            <ArrowLeft size={20} style={isRtl ? { transform: 'scaleX(-1)' } : undefined} />
          </button>
        ) : null}
        <h1>{t(title)}</h1>
        {actions ? <div className="header-actions">{actions}</div> : null}
      </div>

      <div className="header-right">
        <div className="lang-switch" role="group" aria-label={t('Language')}>
          <button
            type="button"
            className={locale === 'en' ? 'lang-btn is-on' : 'lang-btn'}
            onClick={() => setLocale('en')}
          >
            EN
          </button>
          <button
            type="button"
            className={locale === 'ar' ? 'lang-btn is-on' : 'lang-btn'}
            onClick={() => setLocale('ar')}
          >
            ع
          </button>
          <Languages size={14} className="lang-switch-icon" aria-hidden="true" />
        </div>
        <button className="icon-btn inbox-btn" onClick={() => navigate(paths.inbox)} aria-label={t('Inbox')}>
          <Bell size={18} />
          {unreadCount > 0 ? <span className="inbox-badge">{unreadCount > 99 ? '99+' : unreadCount}</span> : null}
        </button>
        <div className="admin-chip">
          <img src={admin?.avatar || '/logo.png'} alt="" className="avatar-img" />
          <div>
            <strong>{admin?.name || t('Admin')}</strong>
            <small>{t(admin?.role || 'Super Admin')}</small>
          </div>
        </div>
        <button className="icon-btn logout-btn" onClick={logout} aria-label={t('Log out')}>
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
