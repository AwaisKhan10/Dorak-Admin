import { permissionSections } from '@/features/content/data/store'

const SECTION_BY_NAV = {
  Dashboard: 'Dashboard',
  Categories: 'Content (Categories, Games, Challenges)',
  Games: 'Content (Categories, Games, Challenges)',
  Challenges: 'Content (Categories, Games, Challenges)',
  'Media Library': 'Content (Categories, Games, Challenges)',
  'How to Play': 'Content (Categories, Games, Challenges)',
  Seasons: 'Campaigns (Seasons, Lineups, Banners)',
  'Official Lineups': 'Campaigns (Seasons, Lineups, Banners)',
  Banners: 'Campaigns (Seasons, Lineups, Banners)',
  Helpers: 'Gameplay (Helpers, Modes, Punishments)',
  'Game Modes': 'Gameplay (Helpers, Modes, Punishments)',
  Punishments: 'Gameplay (Helpers, Modes, Punishments)',
  'Round Packages': 'Commerce (Packages, Coupons)',
  Coupons: 'Commerce (Packages, Coupons)',
  Transactions: 'Transactions (read-only)',
  Users: 'Users',
  'Support Tickets': 'Support Tickets',
  Notifications: 'Notifications',
  Inbox: 'Notifications',
  Reports: 'Reports',
  Settings: 'Dashboard',
  'Roles & Permissions': 'Dashboard',
  'Activity Log': 'Dashboard',
}

export function canAccessSection(admin, section) {
  if (!admin) return false
  const role = admin.adminRole || admin.roleName || admin.role
  if (role === 'Super Admin' || role === 'Admin') return true
  const perms = admin.permissions && typeof admin.permissions === 'object' ? admin.permissions : {}
  if (!Object.keys(perms).length) return true
  return perms[section] === true
}

export function canAccessNavItem(admin, itemLabel) {
  const section = SECTION_BY_NAV[itemLabel]
  if (!section) return true
  return canAccessSection(admin, section)
}

export { permissionSections, SECTION_BY_NAV }
