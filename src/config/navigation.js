import { paths } from '@/app/router/paths'

export const navigation = [
  {
    id: 'home',
    label: 'Home',
    alwaysOpen: true,
    items: [{ label: 'Dashboard', path: paths.dashboard, enabled: true }],
  },
  {
    id: 'content',
    label: 'Content',
    items: [
      { label: 'Categories', path: paths.categories, enabled: true },
      { label: 'Games', path: paths.games, enabled: true },
      { label: 'Challenges', path: paths.challenges, enabled: true },
      { label: 'How to Play', path: paths.howToPlay, enabled: true },
      { label: 'Media Library', path: paths.media, enabled: true },
    ],
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    items: [
      { label: 'Seasons', path: paths.seasons, enabled: true },
      { label: 'Official Lineups', path: paths.lineups, enabled: true },
      { label: 'Banners', path: paths.banners, enabled: true },
    ],
  },
  {
    id: 'gameplay',
    label: 'Gameplay',
    items: [
      { label: 'Helpers', path: paths.helpers, enabled: true },
      { label: 'Game Modes', path: paths.modes, enabled: true },
      { label: 'Punishments', path: paths.punishments, enabled: true },
    ],
  },
  {
    id: 'commerce',
    label: 'Commerce',
    items: [
      { label: 'Round Packages', path: paths.packages, enabled: true },
      { label: 'Coupons', path: paths.coupons, enabled: true },
      { label: 'Transactions', path: paths.transactions, enabled: true },
    ],
  },
  { id: 'users', label: 'Users & Support', items: [
    { label: 'Users', path: paths.users, enabled: true },
    { label: 'Support Tickets', path: paths.tickets, enabled: true },
  ] },
  { id: 'communication', label: 'Communication', items: [
    { label: 'Notifications', path: paths.notifications, enabled: true },
    { label: 'Inbox', path: paths.inbox, enabled: true },
  ] },
  { id: 'insights', label: 'Insights', items: [
    { label: 'Reports', path: paths.reports, enabled: true },
  ] },
  { id: 'system', label: 'System', items: [
    { label: 'Settings', path: paths.settings, enabled: true },
    { label: 'Roles & Permissions', path: paths.roles, enabled: true },
    { label: 'Activity Log', path: paths.activity, enabled: true },
  ] },
]
