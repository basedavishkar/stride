export type BadgeId =
  | 'lvl5'
  | 'save100'
  | 'streak7'
  | 'first-debt'
  | 'no-spend-hero'
  | 'networth-positive'

export type Badge = {
  id: BadgeId
  title: string
  caption: string
  icon: 'trophy' | 'seed' | 'flame' | 'shield' | 'ban' | 'balance'
}

export const BADGE_REGISTRY: Record<BadgeId, Badge> = {
  lvl5: {
    id: 'lvl5',
    title: 'Level 5 Reached',
    caption: 'You’re getting warmed up!',
    icon: 'trophy',
  },
  save100: {
    id: 'save100',
    title: 'First $100 Saved',
    caption: 'You planted your wealth seed.',
    icon: 'seed',
  },
  streak7: {
    id: 'streak7',
    title: '7-Day Streak',
    caption: 'Consistency is your superpower.',
    icon: 'flame',
  },
  'first-debt': {
    id: 'first-debt',
    title: 'First Debt Payment',
    caption: 'You made a dent in the monster.',
    icon: 'shield',
  },
  'no-spend-hero': {
    id: 'no-spend-hero',
    title: 'No-Spend Hero',
    caption: 'You fought temptation and won.',
    icon: 'ban',
  },
  'networth-positive': {
    id: 'networth-positive',
    title: 'Positive Net Worth',
    caption: 'You crossed into the green zone.',
    icon: 'balance',
  },
}

export function getAllBadges(): Badge[] {
  return Object.values(BADGE_REGISTRY)
}
