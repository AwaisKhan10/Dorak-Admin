import { Fragment, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Activity,
  BadgePercent,
  Bell,
  ChevronDown,
  ClipboardList,
  FolderKanban,
  Gamepad2,
  HelpCircle,
  Image,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  ListOrdered,
  Package,
  Receipt,
  Scale,
  Settings,
  Shield,
  Ticket,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react'
import { navigation } from '@/config/navigation'
import { WavyDivider } from '@/components/ui/WavyDivider'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/context/AuthContext'
import { canAccessNavItem } from '@/lib/permissions'
import { useLocale } from '@/i18n/locale'

const NAV_ICONS = {
  Dashboard: LayoutDashboard,
  Categories: FolderKanban,
  Games: Gamepad2,
  'How to Play': HelpCircle,
  'Media Library': Image,
  Seasons: Trophy,
  'Official Lineups': ListOrdered,
  Banners: LayoutTemplate,
  Helpers: Wand2,
  'Game Modes': Gamepad2,
  Punishments: Scale,
  'Round Packages': Package,
  Coupons: BadgePercent,
  Transactions: Receipt,
  Users: Users,
  'Support Tickets': Ticket,
  Notifications: Bell,
  Inbox: Inbox,
  Reports: Activity,
  Settings: Settings,
  'Roles & Permissions': Shield,
  'Activity Log': ClipboardList,
}

function MenuGlyph() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <path d="M8 1.2h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M0 7h22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 12.8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function groupHasActive(group, pathname) {
  if (group.id === 'content' && pathname.startsWith('/content')) return true
  if (group.id === 'campaigns' && pathname.startsWith('/campaigns')) return true
  if (group.id === 'gameplay' && pathname.startsWith('/gameplay')) return true
  if (group.id === 'commerce' && pathname.startsWith('/commerce')) return true
  if (group.id === 'users' && (pathname.startsWith('/users') || pathname.startsWith('/support'))) return true
  if (group.id === 'communication' && pathname.startsWith('/communication')) return true
  if (group.id === 'insights' && pathname.startsWith('/insights')) return true
  if (group.id === 'system' && pathname.startsWith('/system')) return true
  return group.items.some((item) => item.path === pathname)
}

function itemIsActive(item, pathname) {
  if (item.path === pathname) return true
  if (item.path === paths.games && (pathname === paths.games || pathname.startsWith('/content/games/'))) return true
  if (item.path === paths.howToPlay && (pathname.startsWith('/content/howtoplay') || pathname.startsWith('/system/howtoplay'))) return true
  if (item.path === paths.seasons && pathname.startsWith('/campaigns/seasons')) return true
  if (item.path === paths.lineups && pathname.startsWith('/campaigns/lineups')) return true
  if (item.path === paths.banners && pathname.startsWith('/campaigns/banners')) return true
  if (item.path === paths.users && pathname.startsWith('/users/')) return true
  if (item.path === paths.tickets && pathname.startsWith('/support/tickets/')) return true
  if (item.path === paths.notifications && pathname.startsWith('/communication/notifications/')) return true
  return false
}

function NavItemIcon({ label }) {
  const Icon = NAV_ICONS[label] || LayoutDashboard
  return <Icon size={18} strokeWidth={2} aria-hidden="true" />
}

export function Sidebar({ open, collapsed, onClose, onToggleCollapse }) {
  const { pathname } = useLocation()
  const { admin } = useAuth()
  const { t } = useLocale()
  const [openGroups, setOpenGroups] = useState({})

  useEffect(() => {
    const active = navigation.find((group) => !group.alwaysOpen && groupHasActive(group, pathname))
    if (active) {
      setOpenGroups((prev) => ({ ...prev, [active.id]: true }))
    }
  }, [pathname])

  function toggleGroup(id) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function handleGlyphClick() {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches) {
      onClose?.()
      return
    }
    onToggleCollapse?.()
  }

  return (
    <>
      {open ? <button className="sidebar-backdrop" onClick={onClose} aria-label={t('Close menu')} /> : null}

      <aside className={`sidebar${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
        <div className="sidebar-brand">
          <img src="/sidebar-logo.png" alt="Dorak" className="sidebar-logo" />
          <button
            type="button"
            className="menu-glyph-btn"
            onClick={handleGlyphClick}
            aria-label={collapsed ? t('Expand menu') : t('Collapse menu')}
          >
            <MenuGlyph />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((group, index) => {
            const visibleItems = group.items.filter((item) => canAccessNavItem(admin, item.label))
            if (!visibleItems.length) return null
            const expanded = collapsed || group.alwaysOpen || openGroups[group.id]

            return (
              <Fragment key={group.id}>
                {index > 0 ? <WavyDivider className="sidebar-wave" /> : null}

                {group.alwaysOpen ? null : (
                  <button type="button" className="nav-group-btn" onClick={() => toggleGroup(group.id)}>
                    <span>{t(group.label)}</span>
                    <ChevronDown size={16} strokeWidth={2} className={expanded ? 'chevron is-open' : 'chevron'} />
                  </button>
                )}

                {expanded && visibleItems.length > 0 ? (
                  <div className={group.alwaysOpen || collapsed ? 'nav-sub' : 'nav-sub is-accordion'}>
                    {visibleItems.map((item) => {
                      if (!item.enabled) {
                        return (
                          <span key={item.label} className="nav-item is-disabled" title={t(item.label)}>
                            <NavItemIcon label={item.label} />
                            <span className="nav-item-label">{t(item.label)}</span>
                          </span>
                        )
                      }

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === '/'}
                          title={t(item.label)}
                          className={() => (itemIsActive(item, pathname) ? 'nav-item is-active' : 'nav-item')}
                          onClick={onClose}
                        >
                          <NavItemIcon label={item.label} />
                          <span className="nav-item-label">{t(item.label)}</span>
                        </NavLink>
                      )
                    })}
                  </div>
                ) : null}
              </Fragment>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
