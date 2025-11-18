export type CosmeticCategory = 'tower' | 'sprite' | 'trail'

export type CosmeticItem = {
  id: string
  name: string
  description: string
  price: number
  category: CosmeticCategory
  rarity: 'common' | 'rare' | 'legendary'
  previewGradient?: string
}

export const COSMETICS: CosmeticItem[] = [
  {
    id: 'tower-classic',
    name: 'Classic Glow',
    description: 'Default skyline with warm midnight gradient.',
    price: 0,
    category: 'tower',
    rarity: 'common',
    previewGradient: 'from-[#261c52] via-[#34286d] to-[#1a1340]',
  },
  {
    id: 'tower-dawnrise',
    name: 'Dawnrise Skyline',
    description: 'Sunrise hues that shimmer as you climb.',
    price: 180,
    category: 'tower',
    rarity: 'rare',
    previewGradient: 'from-[#ff8a65] via-[#ffcc80] to-[#7e57c2]',
  },
  {
    id: 'tower-nebula',
    name: 'Nebula Crown',
    description: 'Interstellar purples with aurora pulses.',
    price: 320,
    category: 'tower',
    rarity: 'legendary',
    previewGradient: 'from-[#5e35b1] via-[#8e24aa] to-[#26c6da]',
  },
  {
    id: 'sprite-default',
    name: 'Stride Sprite',
    description: 'Your default cheering companion.',
    price: 0,
    category: 'sprite',
    rarity: 'common',
  },
  {
    id: 'sprite-ember',
    name: 'Ember Spark',
    description: 'Fiery sprite with glowing embers.',
    price: 150,
    category: 'sprite',
    rarity: 'rare',
  },
  {
    id: 'sprite-orbit',
    name: 'Orbit Bloom',
    description: 'Celestial sprite with orbiting starlight.',
    price: 260,
    category: 'sprite',
    rarity: 'legendary',
  },
  {
    id: 'trail-aurora',
    name: 'Aurora Trail',
    description: 'Soft luminous streak following your XP gains.',
    price: 0,
    category: 'trail',
    rarity: 'common',
  },
  {
    id: 'trail-comet',
    name: 'Comet Burst',
    description: 'Streak of gold sparks with each XP burst.',
    price: 120,
    category: 'trail',
    rarity: 'rare',
  },
  {
    id: 'trail-spectral',
    name: 'Spectral Veil',
    description: 'Legendary chromatic trail that pulses with your level.',
    price: 240,
    category: 'trail',
    rarity: 'legendary',
  },
]
