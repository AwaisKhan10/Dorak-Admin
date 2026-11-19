import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from '@/app/router/ProtectedRoute'
import { paths } from '@/app/router/paths'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { CheckEmailPage } from '@/features/auth/pages/CheckEmailPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { CategoriesPage } from '@/features/content/pages/CategoriesPage'
import { GamesPage } from '@/features/content/pages/GamesPage'
import { GameFormPage } from '@/features/content/pages/GameFormPage'
import { ChallengesPage } from '@/features/challenges/pages/ChallengesPage'
import { ChallengeFormPage } from '@/features/challenges/pages/ChallengeFormPage'
import { MediaLibraryPage } from '@/features/media/pages/MediaLibraryPage'
import { SeasonsPage } from '@/features/campaigns/pages/SeasonsPage'
import { SeasonFormPage } from '@/features/campaigns/pages/SeasonFormPage'
import { LineupsPage } from '@/features/campaigns/pages/LineupsPage'
import { LineupFormPage } from '@/features/campaigns/pages/LineupFormPage'
import { BannersPage } from '@/features/campaigns/pages/BannersPage'
import { BannerFormPage } from '@/features/campaigns/pages/BannerFormPage'
import { HelpersPage } from '@/features/gameplay/pages/HelpersPage'
import { GameModesPage } from '@/features/gameplay/pages/GameModesPage'
import { PunishmentsPage } from '@/features/gameplay/pages/PunishmentsPage'
import { PackagesPage } from '@/features/commerce/pages/PackagesPage'
import { CouponsPage } from '@/features/commerce/pages/CouponsPage'
import { TransactionsPage } from '@/features/commerce/pages/TransactionsPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { UserDetailPage } from '@/features/users/pages/UserDetailPage'
import { TicketsPage } from '@/features/users/pages/TicketsPage'
import { TicketDetailPage } from '@/features/users/pages/TicketDetailPage'
import { NotificationsPage } from '@/features/communication/pages/NotificationsPage'
import { SendNotificationPage } from '@/features/communication/pages/SendNotificationPage'
import { NotificationDetailPage } from '@/features/communication/pages/NotificationDetailPage'
import { InboxPage } from '@/features/communication/pages/InboxPage'
import { ReportsPage } from '@/features/insights/pages/ReportsPage'
import { SettingsPage } from '@/features/system/pages/SettingsPage'
import { RolesPage } from '@/features/system/pages/RolesPage'
import { ActivityLogPage } from '@/features/system/pages/ActivityLogPage'
import { HowToPlayPage } from '@/features/system/pages/HowToPlayPage'
import { HowToPlayFormPage } from '@/features/system/pages/HowToPlayFormPage'

export function AppRouter() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  )
}
