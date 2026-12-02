import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { PageHeaderContext } from '@/components/layout/pageHeader'
import { DashboardShimmer, TableShimmer, CategoriesShimmer, CardGridShimmer, FormShimmer, DetailShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { useContent } from '@/features/content/context/ContentContext'
import { resourcesForPath } from '@/services/admin/loadStore'

function pageMeta(pathname) {
  if (pathname === paths.addGame) return { title: 'Add New Game', backTo: paths.games }
  if (pathname.includes('/content/games/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Game', backTo: paths.games }
  }
  if (pathname === paths.games) return { title: 'Games' }
  if (pathname === paths.addChallenge) return { title: 'Add Challenge', backTo: paths.challenges }
  if (pathname.includes('/content/challenges/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Challenge', backTo: paths.challenges }
  }
  if (pathname.startsWith(paths.challenges)) return { title: 'Challenges' }
  if (pathname.startsWith(paths.media)) return { title: 'Media Library' }
  if (pathname === paths.addSeason) return { title: 'Create Season', backTo: paths.seasons }
  if (pathname.includes('/campaigns/seasons/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Season', backTo: paths.seasons }
  }
  if (pathname.startsWith(paths.seasons)) return { title: 'Seasons' }
  if (pathname === paths.addLineup) return { title: 'Create Lineup', backTo: paths.lineups }
  if (pathname.includes('/campaigns/lineups/') && pathname.endsWith('/edit')) {
    return { title: 'Edit Lineup', backTo: paths.lineups }
  }
  if (pathname.startsWith(paths.lineups)) return { title: 'Official Lineups' }
  if (pathname === paths.addBanner) return { title: 'Create Banner', backTo: paths.banners }
  if (pathname.includes('/campaigns/banners/') && pathname.endsWith('/edit')) {
    return { title: 'Create Banner', backTo: paths.banners }
  }
  if (pathname.startsWith(paths.banners)) return { title: 'Banners' }
  if (pathname.startsWith(paths.helpers)) return { title: 'Helpers' }
  if (pathname.startsWith(paths.modes)) return { title: 'Game Modes' }
  if (pathname.startsWith(paths.punishments)) return { title: 'Punishments' }
  if (pathname.startsWith(paths.packages)) return { title: 'Round Packages' }
  if (pathname.startsWith(paths.coupons)) return { title: 'Coupons' }
  if (pathname.startsWith(paths.transactions)) return { title: 'Transactions' }
  if (pathname.startsWith(paths.categories)) return { title: 'Categories' }
  if (pathname.startsWith(paths.inbox)) return { title: 'Inbox' }
  if (pathname === paths.sendNotification) return { title: 'Send Notification', backTo: paths.notifications }
  if (pathname.startsWith(paths.notifications)) return { title: 'Notifications' }
  if (pathname.startsWith(paths.tickets)) return { title: 'Support Tickets' }
  if (pathname.startsWith(paths.users)) return { title: 'Users' }
  if (pathname.startsWith(paths.reports)) return { title: 'Reports' }
  if (pathname.startsWith(paths.settings)) return { title: 'Settings' }
  if (pathname.startsWith(paths.roles)) return { title: 'Roles & Permissions' }
  if (pathname.startsWith(paths.activity)) return { title: 'Activity Log' }
  if (pathname === paths.addHowToPlay || pathname.endsWith('/howtoplay/new')) {
    return { title: 'Add How to Play', backTo: paths.howToPlay }
  }
  if (pathname.includes('/howtoplay/') && pathname.endsWith('/edit')) {
    return { title: 'Edit How to Play', backTo: paths.howToPlay }
  }
  if (pathname.startsWith(paths.howToPlay) || pathname.startsWith('/system/howtoplay')) {
    return { title: 'How to Play' }
  }
  if (pathname === paths.dashboard) return { title: 'Dashboard' }
  return { title: 'Dorak Admin' }
}

function InitialPageShimmer({ pathname }) {
  if (pathname === paths.dashboard) return <DashboardShimmer />
  if (pathname === paths.reports) return <DashboardShimmer />
  if (pathname.startsWith(paths.categories) || pathname === paths.games) return <CategoriesShimmer />
  if (pathname.startsWith(paths.media)) {
    return (
      <div className="page" aria-busy="true">
        <CardGridShimmer count={8} />
      </div>
    )
  }
  if (pathname.startsWith(paths.settings)) return <FormShimmer />
  if (pathname.includes('/edit') || pathname.includes('/users/') || pathname.includes('/tickets/') || pathname.includes('/notifications/')) {
    return <DetailShimmer />
  }
  if (
    pathname === paths.addGame
    || pathname === paths.addChallenge
    || pathname === paths.addSeason
    || pathname === paths.addLineup
    || pathname === paths.addBanner
    || pathname === paths.sendNotification
  ) {
    return <FormShimmer />
  }
  return <TableShimmer columns={5} rows={7} />
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [override, setOverride] = useState(null)
  const { pathname } = useLocation()
  const { hydrating, ready, syncError, ensureResources } = useContent()
  const meta = { ...pageMeta(pathname), ...override }

  useEffect(() => {
    if (!ready) return undefined
    const keys = resourcesForPath(pathname)
    if (keys.length) ensureResources(keys)
    return undefined
  }, [ready, pathname, ensureResources])

  return (
    <PageHeaderContext.Provider value={setOverride}>
      <div className={`admin-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <Sidebar
          open={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
        />
        <div className="admin-main">
          {hydrating || !ready ? <div className="top-loader" /> : null}
          <Header
            title={meta.title}
            backTo={meta.backTo}
            onMenuClick={() => setSidebarOpen(true)}
          />
          <main className="admin-content">
            {syncError ? <p className="sync-banner">{syncError}</p> : null}
            {!ready ? <InitialPageShimmer pathname={pathname} /> : <Outlet />}
          </main>
        </div>
      </div>
    </PageHeaderContext.Provider>
  )
}
