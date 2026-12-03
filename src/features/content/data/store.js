const STORAGE_KEY = 'dorak_admin_store_v3'

export const seedCategories = [
  { id: 'cat-sports', name: 'Sports', image: null, active: true },
  { id: 'cat-movies', name: 'Movies', image: null, active: true },
  { id: 'cat-music', name: 'Music', image: null, active: false },
]

const howToPlayByName = {
  'Guess the Player': '1. The host reveals hints one by one.\n2. Each hint costs points — earlier guesses are worth more.\n3. Teams guess the player. Host awards the correct team.',
  'Draw & Guess': '1. One player scans the QR and draws the secret word on their phone.\n2. Teammates watch the live canvas and guess what it is.\n3. Host confirms the answer and awards points.',
  Coloring: '1. One player scans the QR and colors the prompt on their phone.\n2. Teammates watch the live canvas and guess the subject.\n3. Host reveals the answer and awards the team.',
  Describe: '1. One player gets a secret title on their phone (QR).\n2. They describe it without saying banned words.\n3. Teammates guess. Host awards the correct team.',
  Acting: '1. One player gets a secret title on their phone (QR).\n2. They act it out with no words.\n3. Teammates guess. Host awards the correct team.',
  'No Words': '1. One player scans the QR to see the secret title.\n2. They communicate without saying the answer.\n3. Teammates guess. Host awards points.',
  Ordering: '1. Six items appear on screen in a mixed order.\n2. The team rearranges them into the correct order.\n3. Host checks the answer and awards points.',
  'Spot the Differences': '1. Tap Start challenge to reveal the two play images.\n2. Find the differences before time runs out.\n3. Show Answer reveals the circled answer images.',
  'Players Challenge': '1. A character or player image is shown.\n2. Teams race to name who it is.\n3. Host reveals the name and awards points.',
  'Image Challenge': '1. Study the play image on screen.\n2. Tap Start challenge, then answer the question from what you saw.\n3. Show Answer reveals the answer image so the host can confirm.',
  'Video Challenge': '1. Watch the full video first (before the question).\n2. Tap Start challenge — only the question stays on screen.\n3. Show Answer reveals the answer video so the host can confirm.',
  'Audio Challenge': '1. Listen to the audio clip.\n2. Answer the related question.\n3. Host reveals the answer and awards the team.',
  '30 Seconds': '1. A set of quick prompts appears for 30 seconds.\n2. Tap prompts as the team answers them.\n3. After time, host marks who got each answer and points are split.',
  'Last Goal': '1. The final challenge decides the winner.\n2. Both teams get one chance at the last goal.\n3. Host awards points and the session ends.',
  'True or False': '1. Read the statement on screen.\n2. Choose True or False (no pass to the other team).\n3. Host confirms and awards points.',
  'Multiple Choice': '1. Read the question and the four options.\n2. Select an option (host confirms with Next Team / Show Answer).\n3. Host awards the team that answered correctly.',
  Situations: '1. A situation challenge is shown to both teams.\n2. First correct answer wins the points.\n3. Host reveals the answer and awards the winner.',
}

export const seedGames = [
  { id: 'game-player', name: 'Guess the Player', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Guess the Player'], image: null, active: true },
  { id: 'game-draw', name: 'Draw & Guess', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Draw & Guess'], image: null, active: true },
  { id: 'game-color', name: 'Coloring', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName.Coloring, image: null, active: true },
  { id: 'game-describe', name: 'Describe', categoryId: 'cat-movies', description: '', howToPlay: howToPlayByName.Describe, image: null, active: true },
  { id: 'game-acting', name: 'Acting', categoryId: 'cat-movies', description: '', howToPlay: howToPlayByName.Acting, image: null, active: true },
  { id: 'game-order', name: 'Ordering', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName.Ordering, image: null, active: true },
  { id: 'game-spot', name: 'Spot the Differences', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Spot the Differences'], image: null, active: true },
  { id: 'game-players', name: 'Players Challenge', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Players Challenge'], image: null, active: true },
  { id: 'game-image', name: 'Image Challenge', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Image Challenge'], image: null, active: true },
  { id: 'game-video', name: 'Video Challenge', categoryId: 'cat-movies', description: '', howToPlay: howToPlayByName['Video Challenge'], image: null, active: true },
  { id: 'game-audio', name: 'Audio Challenge', categoryId: 'cat-movies', description: '', howToPlay: howToPlayByName['Audio Challenge'], image: null, active: true },
  { id: 'game-nowords', name: 'No Words', categoryId: 'cat-movies', description: '', howToPlay: howToPlayByName['No Words'], image: null, active: true },
  { id: 'game-30', name: '30 Seconds', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['30 Seconds'], image: null, active: true },
  { id: 'game-goal', name: 'Last Goal', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Last Goal'], image: null, active: true },
  { id: 'game-tf', name: 'True or False', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['True or False'], image: null, active: true },
  { id: 'game-mcq', name: 'Multiple Choice', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName['Multiple Choice'], image: null, active: true },
  { id: 'game-sit', name: 'Situations', categoryId: 'cat-sports', description: '', howToPlay: howToPlayByName.Situations, image: null, active: true },
]

export const seedChallenges = Array.from({ length: 8 }, (_, index) => ({
  id: `ch-${index + 1}`,
  title: 'Who is this football player?',
  gameId: 'game-player',
  categoryId: 'cat-sports',
  difficulty: '200',
  variations: 3,
  seasonId: '',
  active: true,
}))

export const seedMedia = Array.from({ length: 12 }, (_, index) => ({
  id: `media-${index + 1}`,
  name: 'player_ronaldo.jpg',
  type: 'image',
  size: '1.2 MB',
  usedIn: 3,
  src: null,
}))

export const seedSeasons = [
  {
    id: 'season-wc',
    name: 'World Cup 2026',
    description: '',
    active: true,
    startDate: '2026-06-01',
    endDate: '2026-07-15',
    lineups: ['Best Country Games'],
    games: ['True or False', 'Multiple Choice', 'Situations'],
    challenges: 24,
    image: null,
  },
  ...Array.from({ length: 8 }, (_, index) => ({
  id: `season-${index + 1}`,
  name: 'Ramadan Season',
  description: '',
  active: true,
  startDate: '2026-03-10',
  endDate: '2026-04-09',
  lineups: ['World Cup Trivia Pack'],
  games: ['True or False', 'Multiple Choice', 'Situations'],
  challenges: 24,
  image: null,
})),
]

export const seedLineups = Array.from({ length: 12 }, (_, index) => ({
  id: `lineup-${index + 1}`,
  name: 'Best Country Games',
  description: '',
  seasonId: index === 0 || index === 4 ? 'season-wc' : '',
  image: null,
  games: ['True or False', 'Multiple Choice', 'Situations'],
  timesUsed: 142,
  active: true,
}))

export const seedBanners = Array.from({ length: 12 }, (_, index) => ({
  id: `banner-${index + 1}`,
  name: 'Summer Sale',
  type: 'Image',
  startDate: '2026-07-01',
  endDate: '2026-07-31',
  destinationType: 'Internal page',
  destination: 'Rounds purchase page',
  link: 'store',
  image: null,
  status: 'Active',
}))

export const seedHelpers = Array.from({ length: 10 }, (_, index) => ({
  id: `helper-${index + 1}`,
  name: index === 0 ? 'Two Answers' : 'Double Points',
  description: "Double the question's value if answered correctly.",
  rule: 'Used once ...',
  uses: 1,
  window: 'First 10s',
  visible: true,
}))

export const seedModes = Array.from({ length: 10 }, (_, index) => ({
  id: `mode-${index + 1}`,
  name: 'Dork',
  description: 'Random playe ...',
  variations: 'All standard variations',
  supported: ['Standard Q&A'],
  visible: true,
}))

export const seedPunishments = Array.from({ length: 10 }, (_, index) => ({
  id: `punish-${index + 1}`,
  text: 'The losing team must speak in a funny accent for the next 10 minutes',
  visible: true,
}))

export const seedPackages = [
  { id: 'pkg-1', label: 'Starter', rounds: 5, price: '1.99', originalPrice: '', offer: false, featured: false, active: true },
  { id: 'pkg-2', label: 'Starter', rounds: 10, price: '3.99', originalPrice: '', offer: false, featured: false, active: true },
  { id: 'pkg-3', label: 'Starter', rounds: 20, price: '6.99', originalPrice: '', offer: false, featured: false, active: true },
  { id: 'pkg-4', label: 'Starter', rounds: 50, price: '14.99', originalPrice: '19.99', offer: false, featured: false, active: true },
]

export const seedCoupons = Array.from({ length: 10 }, (_, index) => ({
  id: `coupon-${index + 1}`,
  code: 'SUMMER24',
  type: '% Discount',
  value: '20%',
  used: 142,
  limit: 500,
  expiry: '2026-08-31',
  audience: 'All users',
  status: 'Active',
  usesPerUser: '1 time',
}))

export const seedTransactions = Array.from({ length: 11 }, (_, index) => ({
  id: `txn-${index + 1}`,
  date: 'Aug 15, 2026 • 14:32',
  user: 'ahmed@email.com',
  type: 'Purchase',
  package: 'Popular (10 rounds)',
  rounds: '+10',
  amount: '$3.99',
  coupon: 'SUMMER24',
  recipient: '+966 50 000 0001',
}))

export const seedAppUsers = Array.from({ length: 12 }, (_, index) => ({
  id: `user-${index + 1}`,
  name: 'Ahmed Al-Rashid',
  email: 'ahmed@email.com',
  phone: '+966 50 000 0001',
  rounds: 24,
  sessions: 18,
  spent: '$14.99',
  joined: 'Jun 12, 2026',
  registeredVia: 'Email',
  status: 'Active',
  avatar: 'https://i.pravatar.cc/100?img=11',
}))

export const seedTickets = Array.from({ length: 10 }, (_, index) => ({
  id: String(1045 - index),
  subject: index === 1 ? 'Rounds not added after purchase' : "Can't complete payment with Apple Pay",
  user: index === 1 ? 'Ahmed Al-Rashid' : 'Noor Al-Hassan',
  userId: 'user-1',
  submitted: index === 1 ? 'Aug 14, 2026 • 22:30' : 'Aug 15, 2026 • 09:14',
  status: 'New',
  attachments: 'None',
  messages: [
    { from: 'user', text: "I just purchased the 10-round package (Popular) and the payment went through on Apple Pay, but my round balance hasn't updated. It's still showing 14 rounds instead of 24." },
    { from: 'support', text: 'Hi Ahmed, thanks for reaching out. Could you please refresh the app and confirm?' },
  ],
}))

export const seedNotifications = Array.from({ length: 10 }, (_, index) => ({
  id: `note-${index + 1}`,
  title: '🎉 Summer Sale – 20% off all packages!',
  body: 'Tap to get your discount before it ends. Use code SUMMER24 at checkout.',
  audience: 'All users',
  sent: 'Aug 1, 2026 • 10:00',
  delivered: '2,841 / 2,847',
  targeted: '2,847',
  opened: '1,204',
  failed: '6',
  status: 'Sent',
}))

export const seedAdmins = [
  { id: 'adm-1', name: 'Hussein Yahya', email: 'hussein@doarak.com', role: 'Super Admin', lastActive: 'Now' },
  { id: 'adm-2', name: 'Hussein Yahya', email: 'hussein@doarak.com', role: 'Content', lastActive: '2h ago' },
  { id: 'adm-3', name: 'Hussein Yahya', email: 'hussein@doarak.com', role: 'Support', lastActive: '1d ago' },
  { id: 'adm-4', name: 'Hussein Yahya', email: 'hussein@doarak.com', role: 'Reports', lastActive: '3d ago' },
]

export const seedActivity = Array.from({ length: 9 }, (_, index) => ({
  id: `act-${index + 1}`,
  date: 'Aug 15 - 14:32',
  admin: 'Hussein Yahya',
  action: 'Created',
  details: "Challenge: 'Who scored this goal?' • Game: Guess the Player • Difficulty: 200",
}))

export const seedTopics = Object.entries(howToPlayByName).map(([title, body], index) => ({
  id: `topic-${index + 1}`,
  title,
  body,
  duration: '2:14',
  uploaded: 'Aug 1, 2026',
  visible: true,
  coverImage: null,
  video: null,
  image: null,
  gameId: seedGames.find((game) => game.name === title)?.id || null,
}))

export const seedSettings = {
  language: 'Arabic',
  sessionLanguage: 'Arabic',
  team1Timer: 60,
  team2Timer: 30,
  modes: { Dorak: true, 'True or False': true, 'Multiple Choice': true, Punishment: true, Situations: true, 'Golden Question': false },
  privacy: '',
  terms: '',
  twitter: '',
  instagram: '',
}

export const permissionSections = [
  'Dashboard',
  'Content (Categories, Games, Challenges)',
  'Campaigns (Seasons, Lineups, Banners)',
  'Gameplay (Helpers, Modes, Punishments)',
  'Commerce (Packages, Coupons)',
  'Transactions (read-only)',
  'Users',
  'Support Tickets',
  'Notifications',
  'Reports',
]

export const emptyStore = {
  categories: seedCategories,
  games: seedGames,
  challenges: seedChallenges,
  media: seedMedia,
  seasons: seedSeasons,
  lineups: seedLineups,
  banners: seedBanners,
  helpers: seedHelpers,
  gameModes: seedModes,
  punishments: seedPunishments,
  packages: seedPackages,
  coupons: seedCoupons,
  transactions: seedTransactions,
  appUsers: seedAppUsers,
  tickets: seedTickets,
  notifications: seedNotifications,
  admins: seedAdmins,
  activity: seedActivity,
  topics: seedTopics,
  settings: seedSettings,
}

export function createBlankStore() {
  return {
    ...Object.fromEntries(
      Object.entries(emptyStore).map(([key, value]) => [key, Array.isArray(value) ? [] : value]),
    ),
    roles: [],
    inbox: [],
    unreadCount: 0,
    settings: { ...seedSettings, modes: { ...seedSettings.modes } },
  }
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const currentGames = parsed.games || []
      const ids = new Set(currentGames.map((item) => item.id))
      return {
        ...emptyStore,
        ...parsed,
        games: [...currentGames, ...seedGames.filter((item) => !ids.has(item.id))],
        challenges: parsed.challenges || seedChallenges,
        media: parsed.media || seedMedia,
        seasons: parsed.seasons || seedSeasons,
        lineups: parsed.lineups || seedLineups,
        banners: parsed.banners || seedBanners,
        helpers: parsed.helpers || seedHelpers,
        gameModes: parsed.gameModes || seedModes,
        punishments: parsed.punishments || seedPunishments,
        packages: parsed.packages || seedPackages,
        coupons: parsed.coupons || seedCoupons,
        transactions: parsed.transactions || seedTransactions,
        appUsers: parsed.appUsers || seedAppUsers,
        tickets: parsed.tickets || seedTickets,
        notifications: parsed.notifications || seedNotifications,
        admins: parsed.admins || seedAdmins,
        activity: parsed.activity || seedActivity,
        topics: parsed.topics || seedTopics,
        settings: parsed.settings || seedSettings,
      }
    }
  } catch {
    // Fall through to seed data.
  }
  return emptyStore
}

export function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}`
}

export function layoutForGame(name = '') {
  if (name === 'Draw & Guess' || name === 'Coloring') return 'qr'
  if (name === 'Ordering') return 'ordering'
  if (name === 'Players Challenge') return 'character'
  if (name === 'Spot the Differences') return 'spot'
  if (name === 'Guess the Player') return 'hints'
  if (name === 'No Words' || name === 'Acting' || name === 'Describe') return 'nowords'
  if (name === '30 Seconds') return 'questions'
  return 'variations'
}
