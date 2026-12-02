import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from '@/app/router/ProtectedRoute'
import { paths } from '@/app/router/paths'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { DashboardShimmer } from '@/components/ui/Shimmer'

const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const ResetPasswordPage = lazy(() =>
  import('@/features/auth/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
)
const CheckEmailPage = lazy(() =>
  import('@/features/auth/pages/CheckEmailPage').then((m) => ({ default: m.CheckEmailPage })),
)
const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const CategoriesPage = lazy(() =>
  import('@/features/content/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
)
const GamesPage = lazy(() =>
  import('@/features/content/pages/GamesPage').then((m) => ({ default: m.GamesPage })),
)
const GameFormPage = lazy(() =>
  import('@/features/content/pages/GameFormPage').then((m) => ({ default: m.GameFormPage })),
)
const ChallengesPage = lazy(() =>
  import('@/features/challenges/pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage })),
)
const ChallengeFormPage = lazy(() =>
  import('@/features/challenges/pages/ChallengeFormPage').then((m) => ({ default: m.ChallengeFormPage })),
)
const MediaLibraryPage = lazy(() =>
  import('@/features/media/pages/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage })),
)
const SeasonsPage = lazy(() =>
  import('@/features/campaigns/pages/SeasonsPage').then((m) => ({ default: m.SeasonsPage })),
)
const SeasonFormPage = lazy(() =>
  import('@/features/campaigns/pages/SeasonFormPage').then((m) => ({ default: m.SeasonFormPage })),
)
const LineupsPage = lazy(() =>
  import('@/features/campaigns/pages/LineupsPage').then((m) => ({ default: m.LineupsPage })),
)
const LineupFormPage = lazy(() =>
  import('@/features/campaigns/pages/LineupFormPage').then((m) => ({ default: m.LineupFormPage })),
)
const BannersPage = lazy(() =>
  import('@/features/campaigns/pages/BannersPage').then((m) => ({ default: m.BannersPage })),
)
const BannerFormPage = lazy(() =>
  import('@/features/campaigns/pages/BannerFormPage').then((m) => ({ default: m.BannerFormPage })),
)
const HelpersPage = lazy(() =>
  import('@/features/gameplay/pages/HelpersPage').then((m) => ({ default: m.HelpersPage })),
)
const GameModesPage = lazy(() =>
  import('@/features/gameplay/pages/GameModesPage').then((m) => ({ default: m.GameModesPage })),
)
const PunishmentsPage = lazy(() =>
  import('@/features/gameplay/pages/PunishmentsPage').then((m) => ({ default: m.PunishmentsPage })),
)
const PackagesPage = lazy(() =>
  import('@/features/commerce/pages/PackagesPage').then((m) => ({ default: m.PackagesPage })),
)
const CouponsPage = lazy(() =>
  import('@/features/commerce/pages/CouponsPage').then((m) => ({ default: m.CouponsPage })),
)
const TransactionsPage = lazy(() =>
  import('@/features/commerce/pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })),
)
const UsersPage = lazy(() =>
  import('@/features/users/pages/UsersPage').then((m) => ({ default: m.UsersPage })),
)
const UserDetailPage = lazy(() =>
  import('@/features/users/pages/UserDetailPage').then((m) => ({ default: m.UserDetailPage })),
)
const TicketsPage = lazy(() =>
  import('@/features/users/pages/TicketsPage').then((m) => ({ default: m.TicketsPage })),
)
const TicketDetailPage = lazy(() =>
  import('@/features/users/pages/TicketDetailPage').then((m) => ({ default: m.TicketDetailPage })),
)
const NotificationsPage = lazy(() =>
  import('@/features/communication/pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
)
const SendNotificationPage = lazy(() =>
  import('@/features/communication/pages/SendNotificationPage').then((m) => ({ default: m.SendNotificationPage })),
)
const NotificationDetailPage = lazy(() =>
  import('@/features/communication/pages/NotificationDetailPage').then((m) => ({ default: m.NotificationDetailPage })),
)
const InboxPage = lazy(() =>
  import('@/features/communication/pages/InboxPage').then((m) => ({ default: m.InboxPage })),
)
const ReportsPage = lazy(() =>
  import('@/features/insights/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })),
)
const SettingsPage = lazy(() =>
  import('@/features/system/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const RolesPage = lazy(() =>
  import('@/features/system/pages/RolesPage').then((m) => ({ default: m.RolesPage })),
)
const ActivityLogPage = lazy(() =>
  import('@/features/system/pages/ActivityLogPage').then((m) => ({ default: m.ActivityLogPage })),
)
const HowToPlayPage = lazy(() =>
  import('@/features/system/pages/HowToPlayPage').then((m) => ({ default: m.HowToPlayPage })),
)
const HowToPlayFormPage = lazy(() =>
  import('@/features/system/pages/HowToPlayFormPage').then((m) => ({ default: m.HowToPlayFormPage })),
)

function RouteFallback() {
  return <DashboardShimmer />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path={paths.login} element={<LoginPage />} />
            <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
            <Route path={paths.checkEmail} element={<CheckEmailPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path={paths.dashboard} element={<DashboardPage />} />
              <Route path={paths.categories} element={<CategoriesPage />} />
              <Route path={paths.games} element={<GamesPage />} />
              <Route path={paths.addGame} element={<GameFormPage />} />
              <Route path="/content/games/:gameId/edit" element={<GameFormPage />} />
              <Route path={paths.challenges} element={<ChallengesPage />} />
              <Route path={paths.addChallenge} element={<ChallengeFormPage />} />
              <Route path="/content/challenges/:challengeId/edit" element={<ChallengeFormPage />} />
              <Route path={paths.media} element={<MediaLibraryPage />} />
              <Route path={paths.seasons} element={<SeasonsPage />} />
              <Route path={paths.addSeason} element={<SeasonFormPage />} />
              <Route path="/campaigns/seasons/:seasonId/edit" element={<SeasonFormPage />} />
              <Route path={paths.lineups} element={<LineupsPage />} />
              <Route path={paths.addLineup} element={<LineupFormPage />} />
              <Route path="/campaigns/lineups/:lineupId/edit" element={<LineupFormPage />} />
              <Route path={paths.banners} element={<BannersPage />} />
              <Route path={paths.addBanner} element={<BannerFormPage />} />
              <Route path="/campaigns/banners/:bannerId/edit" element={<BannerFormPage />} />
              <Route path={paths.helpers} element={<HelpersPage />} />
              <Route path={paths.modes} element={<GameModesPage />} />
              <Route path={paths.punishments} element={<PunishmentsPage />} />
              <Route path={paths.packages} element={<PackagesPage />} />
              <Route path={paths.coupons} element={<CouponsPage />} />
              <Route path={paths.transactions} element={<TransactionsPage />} />
              <Route path={paths.users} element={<UsersPage />} />
              <Route path="/users/:userId" element={<UserDetailPage />} />
              <Route path={paths.tickets} element={<TicketsPage />} />
              <Route path="/support/tickets/:ticketId" element={<TicketDetailPage />} />
              <Route path={paths.notifications} element={<NotificationsPage />} />
              <Route path={paths.sendNotification} element={<SendNotificationPage />} />
              <Route path="/communication/notifications/:notificationId" element={<NotificationDetailPage />} />
              <Route path={paths.inbox} element={<InboxPage />} />
              <Route path={paths.reports} element={<ReportsPage />} />
              <Route path={paths.settings} element={<SettingsPage />} />
              <Route path={paths.roles} element={<RolesPage />} />
              <Route path={paths.activity} element={<ActivityLogPage />} />
              <Route path={paths.howToPlay} element={<HowToPlayPage />} />
              <Route path={paths.addHowToPlay} element={<HowToPlayFormPage />} />
              <Route path="/content/howtoplay/:topicId/edit" element={<HowToPlayFormPage />} />
              <Route path="/system/howtoplay" element={<HowToPlayPage />} />
              <Route path="/system/howtoplay/new" element={<HowToPlayFormPage />} />
              <Route path="/system/howtoplay/:topicId/edit" element={<HowToPlayFormPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to={paths.dashboard} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
