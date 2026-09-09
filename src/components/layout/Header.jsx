import { Bell, ArrowLeft, LogOut, Menu } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

export function Header({ title, backTo, actions, onMenuClick }) {
  const { admin, logout } = useAuth()
  const { unreadCount } = useContent()
  const navigate = useNavigate()

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        {backTo ? (
          <button className="icon-btn back-btn" onClick={() => navigate(backTo)} aria-label="Go back">
            <ArrowLeft size={20} />
          </button>
        ) : null}
        <h1>{title}</h1>
        {actions ? <div className="header-actions">{actions}</div> : null}
      </div>

      <div className="header-right">
        <button className="icon-btn inbox-btn" onClick={() => navigate(paths.inbox)} aria-label="Inbox">
          <Bell size={18} />
          {unreadCount > 0 ? <span className="inbox-badge">{unreadCount > 99 ? '99+' : unreadCount}</span> : null}
        </button>
        <div className="admin-chip">
          <img src={admin?.avatar || '/logo.png'} alt="" className="avatar-img" />
          <div>
            <strong>{admin?.name || 'Admin'}</strong>
            <small>{admin?.role || 'Super Admin'}</small>
          </div>
        </div>
        <button className="icon-btn logout-btn" onClick={logout} aria-label="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
