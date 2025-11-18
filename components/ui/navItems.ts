export type AppNavItem = {
  label: string
  href: string
  matcher: string
  icon?: string
  hint?: string
}

export const APP_NAV_ITEMS: AppNavItem[] = [
  { label: 'Home', href: '/app/home', matcher: '/app/home', icon: '🏠', hint: 'Daily hub' },
  { label: 'Shield', href: '/app/shield', matcher: '/app/shield', icon: '🛡️', hint: 'Buffer check' },
  { label: 'Track', href: '/app/track', matcher: '/app/track', icon: '📘', hint: 'Log moves' },
  { label: 'Rewards', href: '/app/rewards', matcher: '/app/rewards', icon: '🏅', hint: 'Progress' },
]
